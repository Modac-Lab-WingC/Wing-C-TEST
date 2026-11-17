import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import { ExamRunFailedError } from '#domain/entity/exam/exam-run-failed.error.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { isInSourceLayout, type SourceLayout, sourceLayoutOf } from '#domain/model/exam/source-layout.js';
import type { TestRunReport } from '#domain/model/exam/test-report.js';
import type { CommandOutcome, ExamRunner, GradeOutcome } from '#domain/repository/exam/exam-runner.repository.js';
import { StarterFileCache } from '#infrastructure/persistence/exam/starter-file-cache.js';

import { DockerSandbox, type SandboxResult } from './docker-sandbox.js';
import { DockerImageLoader } from './docker-image-loader.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { junitTestCases } from './junit-report.parser.js';
import { parseJunitPublicChecks, parsePublicChecks, parseResultCasePublicChecks } from './public-check.parser.js';
import { extractStarterFiles } from './starter-extractor.js';
import {
  JUNIT_OUT_DIR,
  readJunitDir,
  replaceSourceScript,
  summaryCase,
  TEST_EXIT_CODE_FILE,
  testRunScript,
  testRunStyleOf,
} from './test-run-script.js';
import { parseVitestReport, stripAnsi } from './vitest-report.parser.js';
import { readText } from './workspace-staging.js';

const MAX_LOG_LENGTH = 20_000;
const SOURCE_INPUT_DIR = '/input';
const GRADER_REPORT_DIR = 'reports';

function sourceFiles(files: readonly WorkspaceFile[], layout: SourceLayout): WorkspaceFile[] {
  return files.filter((file) => isInSourceLayout(layout, file.path));
}

const GRADE_FAILED_MESSAGE = '채점 실행에 실패했습니다. 잠시 후 다시 시도해 주세요.';
const GRADE_INTERRUPTED_MESSAGE = '채점이 끝나기 전에 중단됐습니다. 다시 시도해 주세요.';
const DETAIL_TAIL_LENGTH = 4000;

function tail(text: string): string {
  return stripAnsi(text).trim().slice(-DETAIL_TAIL_LENGTH);
}

async function gradeFailureDetail(docker: SandboxResult): Promise<string> {
  const gradeLog = await readText(join(docker.outDir, 'grade.log'));
  return [
    `exit ${String(docker.code)}${docker.finished ? '' : ' (interrupted)'}, result.json 없음`,
    `stdout: ${tail(docker.stdout)}`,
    `stderr: ${tail(docker.stderr)}`,
    `grade.log: ${tail(gradeLog)}`,
  ].join('\n');
}

function parseJson(text: string): unknown {
  return text === '' ? {} : (JSON.parse(text) as unknown);
}

@Injectable()
export class DockerExamRunner implements ExamRunner {
  private readonly layouts = new Map<string, SourceLayout>();

  constructor(
    private readonly paths: ExamRuntimeConfig,
    private readonly images: DockerImageLoader,
    private readonly sandbox: DockerSandbox,
    private readonly starters: StarterFileCache,
  ) {}

  async starterFiles(exam: ExamPackage): Promise<WorkspaceFile[]> {
    const cached = await this.starters.find(exam.candidateImage.name);
    if (cached.length > 0) {
      return cached;
    }
    await this.images.ensure(exam.candidateImage);
    const files = await extractStarterFiles(exam.candidateImage.name, this.paths.dockerPlatform);
    await this.starters.save(exam.candidateImage.name, files);
    return files;
  }

  async sourceLayout(exam: ExamPackage): Promise<SourceLayout> {
    const image = exam.candidateImage.name;
    const known = this.layouts.get(image);
    if (known !== undefined) {
      return known;
    }
    const layout = sourceLayoutOf((await this.starterFiles(exam)).map((file) => file.path));
    this.layouts.set(image, layout);
    return layout;
  }

  async runTests(exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<TestRunReport> {
    await this.images.ensure(exam.candidateImage);
    const layout = await this.sourceLayout(exam);
    const startedAt = Date.now();
    return this.sandbox.run(
      {
        image: exam.candidateImage.name,
        inputDir: SOURCE_INPUT_DIR,
        files: sourceFiles(files, layout),
        command: ['sh', '-c', testRunScript(exam.workspace, layout)],
        timeoutMs: this.paths.testTimeoutMs,
      },
      (result) =>
        this.readTestReport(result, {
          junit: testRunStyleOf(exam.workspace) === 'junit',
          testCommand: exam.workspace.commands.test ?? '',
          elapsedMs: Date.now() - startedAt,
        }),
    );
  }

  async grade(exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<GradeOutcome> {
    await this.images.ensure(exam.graderImage);
    return this.sandbox.run(
      {
        image: exam.graderImage.name,
        inputDir: '/submission',
        files,
        command: ['grade'],
        timeoutMs: this.paths.gradeTimeoutMs,
      },
      async (docker) => {
        const resultText = await readText(join(docker.outDir, 'result.json'));
        if (resultText === '') {
          throw new ExamRunFailedError(
            docker.finished ? GRADE_FAILED_MESSAGE : GRADE_INTERRUPTED_MESSAGE,
            await gradeFailureDetail(docker),
          );
        }
        const result = JSON.parse(resultText) as unknown;
        return { result, publicChecks: await this.readPublicChecks(docker.outDir, result) };
      },
    );
  }

  async exec(exam: ExamPackage, files: readonly WorkspaceFile[], argv: readonly string[]): Promise<CommandOutcome> {
    await this.images.ensure(exam.candidateImage);
    const layout = await this.sourceLayout(exam);
    const startedAt = Date.now();
    return this.sandbox.run(
      {
        image: exam.candidateImage.name,
        inputDir: SOURCE_INPUT_DIR,
        files: sourceFiles(files, layout),
        command: ['sh', '-c', `${replaceSourceScript(layout)} && exec "$@"`, 'sh', ...argv],
        env: ['CI=1', 'FORCE_COLOR=0'],
        timeoutMs: this.paths.testTimeoutMs,
      },
      (result) => {
        const output = stripAnsi(`${result.stdout}${result.stderr}`);
        return Promise.resolve({
          exitCode: result.code,
          output: output.slice(-MAX_LOG_LENGTH),
          durationMs: Date.now() - startedAt,
        });
      },
    );
  }

  private async readPublicChecks(outDir: string, result: unknown): Promise<GradeOutcome['publicChecks']> {
    const report = parseJson(await readText(join(outDir, 'grading-report.json')));
    const vitest = parsePublicChecks(report, result);
    if (vitest.checks.length > 0) {
      return vitest;
    }
    const suites = await readJunitDir(join(outDir, GRADER_REPORT_DIR));
    const junit = suites.length > 0 ? parseJunitPublicChecks(suites, result) : null;
    return junit !== null && junit.checks.length > 0 ? junit : parseResultCasePublicChecks(result);
  }

  private async readCases(outDir: string, junit: boolean, testCommand: string): Promise<TestRunReport['cases']> {
    if (junit) {
      const cases = junitTestCases(await readJunitDir(join(outDir, JUNIT_OUT_DIR)));
      return cases.length > 0 ? cases : summaryCase(testCommand, await readText(join(outDir, TEST_EXIT_CODE_FILE)));
    }
    const reportText = await readText(join(outDir, 'vitest.json'));
    return reportText === '' ? [] : parseVitestReport(JSON.parse(reportText) as unknown);
  }

  private async readTestReport(
    result: SandboxResult,
    run: { junit: boolean; testCommand: string; elapsedMs: number },
  ): Promise<TestRunReport> {
    const { elapsedMs } = run;
    const cases = await this.readCases(result.outDir, run.junit, run.testCommand);
    const typecheckOk = (await readText(join(result.outDir, 'tsc.code'))).trim() === '0';
    const log = stripAnsi((await readText(join(result.outDir, 'vitest.log'))) + result.stderr);
    return {
      ok: typecheckOk && cases.length > 0 && cases.every((item) => item.status !== 'failed'),
      typecheckOk,
      typecheckLog: stripAnsi(await readText(join(result.outDir, 'tsc.log'))).slice(0, MAX_LOG_LENGTH),
      totalDurationMs: elapsedMs,
      cases,
      log: log.slice(-MAX_LOG_LENGTH),
    };
  }
}
