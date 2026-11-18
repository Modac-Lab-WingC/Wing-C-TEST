import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

import { type CommandResult, runDocker } from './docker-cli.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { withStagingDir, writeFilesTo } from './workspace-staging.js';

const COPY_TIMEOUT_MS = 120_000;
const OUTPUT_DIR = '/out';
const INTERRUPTED_EXIT_CODE = 124;
const INTERRUPTED_NOTICE =
  '\n[sandbox] 컨테이너가 끝나기 전에 docker start -a 가 돌아왔습니다 — 시간 초과 또는 backend 재시작으로 끊겨 강제 종료했습니다.';

export interface SandboxRun {
  readonly image: string;
  readonly inputDir: string;
  readonly files: readonly WorkspaceFile[];
  readonly command: readonly string[];
  readonly env?: readonly string[];
  readonly timeoutMs: number;
}

export interface SandboxResult extends CommandResult {
  readonly outDir: string;
  readonly finished: boolean;
}

interface SettledRun extends CommandResult {
  readonly finished: boolean;
}

@Injectable()
export class DockerSandbox {
  constructor(private readonly paths: ExamRuntimeConfig) {}

  run<T>(spec: SandboxRun, read: (result: SandboxResult) => Promise<T>): Promise<T> {
    return withStagingDir(async (stage) => {
      const name = `exam-run-${randomUUID()}`;
      try {
        await this.create(name, spec);
        await this.copyIn(stage, name, spec);
        const attached = await runDocker(['start', '-a', name], spec.timeoutMs);
        const result = await this.settle(name, attached);
        const outDir = join(stage, 'out');
        await mkdir(outDir, { recursive: true });
        await runDocker(['cp', `${name}:${OUTPUT_DIR}/.`, outDir], COPY_TIMEOUT_MS);
        return await read({ ...result, outDir });
      } finally {
        await runDocker(['rm', '-f', name], COPY_TIMEOUT_MS);
      }
    });
  }

  private async settle(name: string, attached: CommandResult): Promise<SettledRun> {
    const state = await runDocker(
      ['inspect', '--format', '{{.State.Running}} {{.State.ExitCode}}', name],
      COPY_TIMEOUT_MS,
    );
    const [running = '', exitCode = ''] = state.stdout.trim().split(' ');
    if (state.code !== 0 || running === 'false') {
      const code = state.code === 0 ? Number(exitCode) : attached.code;
      return { ...attached, code, finished: true };
    }
    await runDocker(['kill', name], COPY_TIMEOUT_MS);
    return {
      ...attached,
      code: INTERRUPTED_EXIT_CODE,
      stderr: `${attached.stderr}${INTERRUPTED_NOTICE}`,
      finished: false,
    };
  }

  async copyFiles(container: string, files: readonly WorkspaceFile[], targetDir: string): Promise<void> {
    await withStagingDir(async (stage) => {
      await writeFilesTo(stage, files);
      await this.copy(`${stage}/.`, `${container}:${targetDir}`);
    });
  }

  private async create(name: string, spec: SandboxRun): Promise<void> {
    const env = (spec.env ?? []).flatMap((item) => ['-e', item]);
    const args = [
      'create',
      '--name',
      name,
      '--network',
      'none',
      '--platform',
      this.paths.dockerPlatform,
      ...this.paths.containerLimitArgs,
      ...env,
    ];
    const created = await runDocker([...args, spec.image, ...spec.command], COPY_TIMEOUT_MS);
    if (created.code !== 0) {
      throw new Error(`실행 컨테이너를 만들지 못했습니다: ${created.stderr}`);
    }
  }

  private async copyIn(stage: string, name: string, spec: SandboxRun): Promise<void> {
    const input = join(stage, 'in');
    const emptyOut = join(stage, 'empty-out');
    await writeFilesTo(input, spec.files);
    await mkdir(emptyOut, { recursive: true });
    await this.copy(`${input}/.`, `${name}:${spec.inputDir}`);
    await this.copy(`${emptyOut}/.`, `${name}:${OUTPUT_DIR}`);
  }

  private async copy(from: string, to: string): Promise<void> {
    const copied = await runDocker(['cp', from, to], COPY_TIMEOUT_MS);
    if (copied.code !== 0) {
      throw new Error(`컨테이너로 파일을 복사하지 못했습니다: ${copied.stderr}`);
    }
  }
}
