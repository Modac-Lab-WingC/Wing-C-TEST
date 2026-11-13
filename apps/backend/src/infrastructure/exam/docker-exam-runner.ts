import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import { ExamRunFailedError } from '#domain/entity/exam/exam-run-failed.error.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { EDITABLE_ROOT } from '#domain/model/exam/workspace-file-rules.js';
import type { TestRunReport } from '#domain/model/exam/test-report.js';
import type { CommandOutcome, ExamRunner, GradeOutcome } from '#domain/repository/exam/exam-runner.repository.js';
import { StarterFileCache } from '#infrastructure/persistence/exam/starter-file-cache.js';

import { DockerSandbox, type SandboxResult } from './docker-sandbox.js';
import { DockerImageLoader } from './docker-image-loader.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parsePublicChecks } from './public-check.parser.js';
import { extractStarterFiles } from './starter-extractor.js';
import { parseVitestReport, stripAnsi } from './vitest-report.parser.js';
import { readText } from './workspace-staging.js';

const MAX_LOG_LENGTH = 20_000;
const SOURCE_INPUT_DIR = '/input';
const REPLACE_SOURCE = 'rm -rf /workspace/src && mkdir -p /input/src && cp -a /input/src /workspace/src';

const TEST_SCRIPT = [
  REPLACE_SOURCE,
  'npx tsc --noEmit --pretty false > /out/tsc.log 2>&1; echo $? > /out/tsc.code',
  'npx vitest run --reporter=json --outputFile=/out/vitest.json --reporter=default > /out/vitest.log 2>&1',
  'exit 0',
].join('; ');

function sourceFiles(files: readonly WorkspaceFile[]): WorkspaceFile[] {
  return files.filter((file) => file.path.startsWith(EDITABLE_ROOT));
}

function parseJson(text: string): unknown {
  return text === '' ? {} : (JSON.parse(text) as unknown);
}

@Injectable()
export class DockerExamRunner implements ExamRunner {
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

  async runTests(exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<TestRunReport> {
    await this.images.ensure(exam.candidateImage);
    const startedAt = Date.now();
    return this.sandbox.run(
      {
        image: exam.candidateImage.name,
        inputDir: SOURCE_INPUT_DIR,
        files: sourceFiles(files),
        command: ['sh', '-c', TEST_SCRIPT],
        timeoutMs: this.paths.testTimeoutMs,
      },
      (result) => this.readTestReport(result, Date.now() - startedAt),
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
            '채점 실행에 실패했습니다. 잠시 후 다시 시도해 주세요.',
            `exit ${String(docker.code)}: ${docker.stderr.slice(0, MAX_LOG_LENGTH)}`,
          );
        }
        const result = JSON.parse(resultText) as unknown;
        const report = parseJson(await readText(join(docker.outDir, 'grading-report.json')));
        return { result, publicChecks: parsePublicChecks(report, result) };
      },
    );
  }

  async exec(exam: ExamPackage, files: readonly WorkspaceFile[], argv: readonly string[]): Promise<CommandOutcome> {
    await this.images.ensure(exam.candidateImage);
    const startedAt = Date.now();
    return this.sandbox.run(
      {
        image: exam.candidateImage.name,
        inputDir: SOURCE_INPUT_DIR,
        files: sourceFiles(files),
        command: ['sh', '-c', `${REPLACE_SOURCE} && exec "$@"`, 'sh', ...argv],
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

  private async readTestReport(result: SandboxResult, elapsedMs: number): Promise<TestRunReport> {
    const reportText = await readText(join(result.outDir, 'vitest.json'));
    const cases = reportText === '' ? [] : parseVitestReport(JSON.parse(reportText) as unknown);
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
