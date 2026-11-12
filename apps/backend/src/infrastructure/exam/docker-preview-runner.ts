import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import { Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamPreviewRunner, PreviewServer } from '#domain/repository/exam/exam-preview.repository.js';

import { runDocker } from './docker-cli.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { ExamPreviewConfig } from './exam-preview.config.js';
import { stripAnsi } from './vitest-report.parser.js';

const CONTAINER_PORT = '5173/tcp';
const COMMAND_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 1000;
const MS_PER_SECOND = 1000;
const READY_PATTERN = /ready in|Local:/;
const MAX_LOG_LENGTH = 2000;

function containerName(sessionId: string): string {
  return `exam-preview-${sessionId}`;
}

@Injectable()
export class DockerPreviewRunner implements ExamPreviewRunner {
  private readonly expiresAt = new Map<string, string>();

  constructor(
    private readonly paths: ExamRuntimeConfig,
    private readonly preview: ExamPreviewConfig,
  ) {}

  async start(exam: ExamPackage, workspaceDir: string, sessionId: string): Promise<PreviewServer> {
    const name = containerName(sessionId);
    const running = await this.publishedPort(name);
    if (running !== null) {
      return this.server(sessionId, running);
    }
    await this.launch(exam, workspaceDir, name);
    this.expiresAt.set(sessionId, new Date(Date.now() + this.preview.ttlSeconds * MS_PER_SECOND).toISOString());
    await this.waitUntilReady(name);
    const port = await this.publishedPort(name);
    if (port === null) {
      throw new Error('미리보기 서버 포트를 찾지 못했습니다.');
    }
    return this.server(sessionId, port);
  }

  async stop(sessionId: string): Promise<void> {
    this.expiresAt.delete(sessionId);
    await runDocker(['rm', '-f', containerName(sessionId)], COMMAND_TIMEOUT_MS);
  }

  private async launch(exam: ExamPackage, workspaceDir: string, name: string): Promise<void> {
    const hostPorts = this.preview.hostPorts.length > 0 ? this.preview.hostPorts : [''];
    let lastError = '';
    for (const hostPort of hostPorts) {
      await runDocker(['rm', '-f', name], COMMAND_TIMEOUT_MS);
      const started = await runDocker(this.runArgs(exam, workspaceDir, name, hostPort), COMMAND_TIMEOUT_MS);
      if (started.code === 0) {
        return;
      }
      lastError = started.stderr;
    }
    await runDocker(['rm', '-f', name], COMMAND_TIMEOUT_MS);
    throw new Error(`미리보기 서버를 시작하지 못했습니다: ${lastError}`);
  }

  private runArgs(exam: ExamPackage, workspaceDir: string, name: string, hostPort: string): string[] {
    return [
      'run',
      '-d',
      '--rm',
      '--name',
      name,
      '--platform',
      this.paths.dockerPlatform,
      '-p',
      `127.0.0.1:${hostPort}:${CONTAINER_PORT}`,
      '-e',
      'CHOKIDAR_USEPOLLING=true',
      '-v',
      `${this.paths.toDockerHostPath(join(workspaceDir, 'src'))}:/workspace/src:ro`,
      '-w',
      '/workspace',
      exam.candidateImage.name,
      'timeout',
      String(this.preview.ttlSeconds),
      'npx',
      'vite',
      '--host',
      '0.0.0.0',
      '--port',
      '5173',
      '--strictPort',
    ];
  }

  private async waitUntilReady(name: string): Promise<void> {
    const deadline = Date.now() + this.preview.readyTimeoutMs;
    while (Date.now() < deadline) {
      const logs = await runDocker(['logs', name], COMMAND_TIMEOUT_MS);
      if (logs.code !== 0) {
        throw new Error(`미리보기 서버가 종료됐습니다: ${logs.stderr.slice(-MAX_LOG_LENGTH)}`);
      }
      if (READY_PATTERN.test(stripAnsi(logs.stdout + logs.stderr))) {
        return;
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error('미리보기 서버가 제한 시간 안에 준비되지 않았습니다.');
  }

  private async publishedPort(name: string): Promise<string | null> {
    const result = await runDocker(['port', name, CONTAINER_PORT], COMMAND_TIMEOUT_MS);
    const match = /:(\d+)\s*$/m.exec(result.stdout);
    return result.code === 0 && match !== null ? (match[1] ?? null) : null;
  }

  private server(sessionId: string, port: string): PreviewServer {
    return {
      baseUrl: this.preview.publicUrl(port),
      expiresAt: this.expiresAt.get(sessionId) ?? '',
    };
  }
}
