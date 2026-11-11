import { cp, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { ContainerImage, ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import { ExamRunFailedError } from '#domain/entity/exam/exam-run-failed.error.js';
import type { TestRunReport } from '#domain/model/exam/test-report.js';
import type { CommandOutcome, ExamRunner, GradeOutcome } from '#domain/repository/exam/exam-runner.repository.js';

import { pipeDockerIntoTar, runDocker } from './docker-cli.js';
import { DockerImageLoader } from './docker-image-loader.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parsePublicChecks } from './public-check.parser.js';
import { parseVitestReport, stripAnsi } from './vitest-report.parser.js';

const MAX_LOG_LENGTH = 20_000;

const TEST_SCRIPT = [
  'npx tsc --noEmit --pretty false > /out/tsc.log 2>&1; echo $? > /out/tsc.code',
  'npx vitest run --reporter=json --outputFile=/out/vitest.json --reporter=default > /out/vitest.log 2>&1',
  'exit 0',
].join('; ');

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function readText(path: string): Promise<string> {
  try {
    return await readFile(path, 'utf8');
  } catch {
    return '';
  }
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9.-]/g, '_');
}

@Injectable()
export class DockerExamRunner implements ExamRunner {
  constructor(
    private readonly paths: ExamRuntimeConfig,
    private readonly images: DockerImageLoader,
  ) {}

  async prepareWorkspace(exam: ExamPackage, workspaceDir: string): Promise<void> {
    const starterDir = await this.ensureStarter(exam.candidateImage);
    await mkdir(workspaceDir, { recursive: true });
    await cp(starterDir, workspaceDir, { recursive: true });
  }

  async runTests(exam: ExamPackage, workspaceDir: string, outDir: string): Promise<TestRunReport> {
    await this.images.ensure(exam.candidateImage);
    const startedAt = Date.now();
    const result = await runDocker(
      [
        ...this.baseRunArgs(),
        '-v',
        `${this.paths.toDockerHostPath(join(workspaceDir, 'src'))}:/workspace/src:ro`,
        '-v',
        `${this.paths.toDockerHostPath(outDir)}:/out`,
        '-w',
        '/workspace',
        exam.candidateImage.name,
        'sh',
        '-c',
        TEST_SCRIPT,
      ],
      this.paths.testTimeoutMs,
    );
    return this.readTestReport(outDir, result.stderr, Date.now() - startedAt);
  }

  async grade(exam: ExamPackage, workspaceDir: string, outDir: string): Promise<GradeOutcome> {
    await this.images.ensure(exam.graderImage);
    const docker = await runDocker(
      [
        ...this.baseRunArgs(),
        '-v',
        `${this.paths.toDockerHostPath(workspaceDir)}:/submission:ro`,
        '-v',
        `${this.paths.toDockerHostPath(outDir)}:/out`,
        exam.graderImage.name,
        'grade',
      ],
      this.paths.gradeTimeoutMs,
    );
    const resultPath = join(outDir, 'result.json');
    if (!(await exists(resultPath))) {
      throw new ExamRunFailedError(
        '채점 실행에 실패했습니다. 잠시 후 다시 시도해 주세요.',
        `exit ${String(docker.code)}: ${docker.stderr.slice(0, MAX_LOG_LENGTH)}`,
      );
    }
    const result = JSON.parse(await readText(resultPath)) as unknown;
    const reportText = await readText(join(outDir, 'grading-report.json'));
    const report = reportText === '' ? {} : (JSON.parse(reportText) as unknown);
    return { resultPath, result, publicChecks: parsePublicChecks(report, result) };
  }

  async exec(exam: ExamPackage, workspaceDir: string, argv: readonly string[]): Promise<CommandOutcome> {
    await this.images.ensure(exam.candidateImage);
    const startedAt = Date.now();
    const result = await runDocker(
      [
        ...this.baseRunArgs(),
        '-e',
        'CI=1',
        '-e',
        'FORCE_COLOR=0',
        '-v',
        `${this.paths.toDockerHostPath(join(workspaceDir, 'src'))}:/workspace/src:ro`,
        '-w',
        '/workspace',
        exam.candidateImage.name,
        ...argv,
      ],
      this.paths.testTimeoutMs,
    );
    const output = stripAnsi(`${result.stdout}${result.stderr}`);
    return { exitCode: result.code, output: output.slice(-MAX_LOG_LENGTH), durationMs: Date.now() - startedAt };
  }

  private baseRunArgs(): string[] {
    return ['run', '--rm', '--network', 'none', '--platform', this.paths.dockerPlatform];
  }

  private async readTestReport(outDir: string, dockerError: string, elapsedMs: number): Promise<TestRunReport> {
    const reportText = await readText(join(outDir, 'vitest.json'));
    const cases = reportText === '' ? [] : parseVitestReport(JSON.parse(reportText) as unknown);
    const typecheckOk = (await readText(join(outDir, 'tsc.code'))).trim() === '0';
    const log = stripAnsi((await readText(join(outDir, 'vitest.log'))) + dockerError);
    return {
      ok: typecheckOk && cases.length > 0 && cases.every((item) => item.status !== 'failed'),
      typecheckOk,
      typecheckLog: stripAnsi(await readText(join(outDir, 'tsc.log'))).slice(0, MAX_LOG_LENGTH),
      totalDurationMs: elapsedMs,
      cases,
      log: log.slice(-MAX_LOG_LENGTH),
    };
  }

  private async ensureStarter(image: ContainerImage): Promise<string> {
    const starterDir = join(this.paths.dataDir, 'starters', sanitize(image.name));
    if (await exists(join(starterDir, 'package.json'))) {
      return starterDir;
    }
    await this.images.ensure(image);
    await rm(starterDir, { recursive: true, force: true });
    await mkdir(starterDir, { recursive: true });
    await pipeDockerIntoTar(
      [...this.baseRunArgs(), image.name, 'tar', '-C', '/workspace', '--exclude=./node_modules', '-cf', '-', '.'],
      starterDir,
    );
    return starterDir;
  }
}
