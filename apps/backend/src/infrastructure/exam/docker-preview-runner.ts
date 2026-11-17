import { setTimeout as sleep } from 'node:timers/promises';

import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { isInSourceLayout, type SourceLayout } from '#domain/model/exam/source-layout.js';
import type {
  ExamPreviewRunner,
  PreviewRequest,
  PreviewResponse,
  PreviewServer,
} from '#domain/repository/exam/exam-preview.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';

import { runDocker } from './docker-cli.js';
import { DockerSandbox } from './docker-sandbox.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { ExamPreviewConfig, PREVIEW_PROXY_ENTRY_PATH } from './exam-preview.config.js';
import { diffPreviewFiles, toContentMap } from './preview-file-sync.js';
import { relayPreviewRequest } from './preview-http-relay.js';
import { previewServerSpec, type PreviewServerSpec } from './preview-server-spec.js';
import { replaceSourceScript } from './test-run-script.js';
import { stripAnsi } from './vitest-report.parser.js';

const COMMAND_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 1000;
const MS_PER_SECOND = 1000;
const NOT_RUNNING_MESSAGE = '서버가 실행 중이 아닙니다. 터미널에서 실행 명령으로 먼저 서버를 띄우세요.';
const MAX_LOG_LENGTH = 2000;
const WORKSPACE_DIR = '/workspace';
const SOURCE_INPUT_DIR = '/input';

function sourceFiles(files: readonly WorkspaceFile[], layout: SourceLayout): WorkspaceFile[] {
  return files.filter((file) => isInSourceLayout(layout, file.path));
}

function directoryNames(layout: SourceLayout): string[] {
  return layout.directories.map((directory) => directory.replace(/\/+$/, ''));
}

function containerName(sessionId: string): string {
  return `exam-preview-${sessionId}`;
}

function containerPort(spec: PreviewServerSpec): string {
  return `${String(spec.port)}/tcp`;
}

@Injectable()
export class DockerPreviewRunner implements ExamPreviewRunner {
  private readonly expiresAt = new Map<string, string>();
  private readonly synced = new Map<string, Map<string, Uint8Array>>();
  private readonly layouts = new Map<string, SourceLayout>();
  private readonly specs = new Map<string, PreviewServerSpec>();

  constructor(
    private readonly paths: ExamRuntimeConfig,
    private readonly preview: ExamPreviewConfig,
    private readonly sandbox: DockerSandbox,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async start(exam: ExamPackage, files: readonly WorkspaceFile[], sessionId: string): Promise<PreviewServer> {
    const name = containerName(sessionId);
    const spec = previewServerSpec(exam.workspace.kind);
    this.specs.set(sessionId, spec);
    this.layouts.set(sessionId, await this.runner.sourceLayout(exam));
    if (!spec.api && (await this.isContainerRunning(name))) {
      await this.joinProxyNetwork(name);
      await this.resync(sessionId, files);
      return this.server(sessionId);
    }
    await this.launch(exam, files, sessionId);
    await this.waitUntilReady(name, spec);
    return this.server(sessionId);
  }

  isRunning(sessionId: string): boolean {
    return this.synced.has(sessionId);
  }

  async sync(sessionId: string, files: readonly WorkspaceFile[]): Promise<void> {
    const previous = this.synced.get(sessionId);
    const layout = this.layouts.get(sessionId);
    if (previous === undefined || layout === undefined) {
      return;
    }
    const next = sourceFiles(files, layout);
    const { changed, removed } = diffPreviewFiles(previous, next);
    const name = containerName(sessionId);
    if (removed.length > 0) {
      await runDocker(
        ['exec', name, 'rm', '-rf', '--', ...removed.map((path) => `${WORKSPACE_DIR}/${path}`)],
        COMMAND_TIMEOUT_MS,
      );
    }
    if (changed.length > 0) {
      await this.sandbox.copyFiles(name, changed, WORKSPACE_DIR);
    }
    this.synced.set(sessionId, toContentMap(next));
  }

  async request(sessionId: string, request: PreviewRequest): Promise<PreviewResponse> {
    const spec = this.specs.get(sessionId);
    if (spec?.api !== true || !(await this.isContainerRunning(containerName(sessionId)))) {
      throw new ExamRuleViolationError(NOT_RUNNING_MESSAGE);
    }
    return relayPreviewRequest(await this.internalUrl(sessionId, spec), request);
  }

  async stop(sessionId: string): Promise<void> {
    this.expiresAt.delete(sessionId);
    this.specs.delete(sessionId);
    this.synced.delete(sessionId);
    this.layouts.delete(sessionId);
    await runDocker(['rm', '-f', containerName(sessionId)], COMMAND_TIMEOUT_MS);
  }

  private async launch(exam: ExamPackage, files: readonly WorkspaceFile[], sessionId: string): Promise<void> {
    const name = containerName(sessionId);
    const layout = this.layouts.get(sessionId) ?? (await this.runner.sourceLayout(exam));
    const sources = sourceFiles(files, layout);
    let lastError = '';
    for (const hostPort of this.hostPortCandidates(previewServerSpec(exam.workspace.kind))) {
      await runDocker(['rm', '-f', name], COMMAND_TIMEOUT_MS);
      const created = await runDocker(this.createArgs(exam, name, layout, hostPort), COMMAND_TIMEOUT_MS);
      if (created.code !== 0) {
        throw new Error(`미리보기 서버를 만들지 못했습니다: ${created.stderr}`);
      }
      await this.sandbox.copyFiles(name, sources, SOURCE_INPUT_DIR);
      const started = await runDocker(['start', name], COMMAND_TIMEOUT_MS);
      if (started.code === 0) {
        this.synced.set(sessionId, toContentMap(sources));
        this.expiresAt.set(sessionId, new Date(Date.now() + this.preview.ttlSeconds * MS_PER_SECOND).toISOString());
        return;
      }
      lastError = started.stderr;
    }
    await runDocker(['rm', '-f', name], COMMAND_TIMEOUT_MS);
    throw new Error(`미리보기 서버를 시작하지 못했습니다: ${lastError}`);
  }

  private hostPortCandidates(spec: PreviewServerSpec): readonly string[] {
    const useRange = !this.preview.proxied && !spec.api && this.preview.hostPorts.length > 0;
    return useRange ? this.preview.hostPorts : [''];
  }

  private async resync(sessionId: string, files: readonly WorkspaceFile[]): Promise<void> {
    const layout = this.layouts.get(sessionId);
    if (!this.synced.has(sessionId) && layout !== undefined) {
      const existing = [...(await this.listSourceDirectories(sessionId, layout)), ...layout.rootFiles];
      this.synced.set(sessionId, new Map(existing.map((path) => [path, new Uint8Array()])));
    }
    await this.sync(sessionId, files);
  }

  private async listSourceDirectories(sessionId: string, layout: SourceLayout): Promise<string[]> {
    const directories = directoryNames(layout);
    if (directories.length === 0) {
      return [];
    }
    const listed = await runDocker(
      ['exec', containerName(sessionId), 'find', ...directories, '-type', 'f'],
      COMMAND_TIMEOUT_MS,
    );
    return listed.stdout.split('\n').filter((line) => line !== '');
  }

  private createArgs(exam: ExamPackage, name: string, layout: SourceLayout, hostPort: string): string[] {
    return [
      'create',
      '--rm',
      '--name',
      name,
      '--platform',
      this.paths.dockerPlatform,
      ...this.exposureArgs(previewServerSpec(exam.workspace.kind), hostPort),
      ...this.paths.containerLimitArgs,
      '-e',
      'CHOKIDAR_USEPOLLING=true',
      '-w',
      WORKSPACE_DIR,
      exam.candidateImage.name,
      'sh',
      '-c',
      `${replaceSourceScript(layout)} && ${previewServerSpec(exam.workspace.kind).command(this.preview.ttlSeconds)}`,
    ];
  }

  private async waitUntilReady(name: string, spec: PreviewServerSpec): Promise<void> {
    const deadline = Date.now() + this.preview.readyTimeoutMs;
    while (Date.now() < deadline) {
      const logs = await runDocker(['logs', name], COMMAND_TIMEOUT_MS);
      if (logs.code !== 0) {
        throw new Error(`미리보기 서버가 종료됐습니다: ${logs.stderr.slice(-MAX_LOG_LENGTH)}`);
      }
      if (spec.ready.test(stripAnsi(logs.stdout + logs.stderr))) {
        return;
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error('미리보기 서버가 제한 시간 안에 준비되지 않았습니다.');
  }

  private exposureArgs(spec: PreviewServerSpec, hostPort: string): string[] {
    return this.preview.proxied
      ? ['--network', this.preview.network]
      : ['-p', `127.0.0.1:${hostPort}:${containerPort(spec)}`];
  }

  private async joinProxyNetwork(name: string): Promise<void> {
    if (!this.preview.proxied) {
      return;
    }
    const inspected = await runDocker(
      ['inspect', '--format', '{{json .NetworkSettings.Networks}}', name],
      COMMAND_TIMEOUT_MS,
    );
    if (inspected.code === 0 && !inspected.stdout.includes(`"${this.preview.network}"`)) {
      await runDocker(['network', 'connect', this.preview.network, name], COMMAND_TIMEOUT_MS);
    }
  }

  private async isContainerRunning(name: string): Promise<boolean> {
    const result = await runDocker(['inspect', '--format', '{{.State.Running}}', name], COMMAND_TIMEOUT_MS);
    return result.code === 0 && result.stdout.trim() === 'true';
  }

  private async publishedPort(name: string, spec: PreviewServerSpec): Promise<string | null> {
    const result = await runDocker(['port', name, containerPort(spec)], COMMAND_TIMEOUT_MS);
    const match = /:(\d+)\s*$/m.exec(result.stdout);
    return result.code === 0 && match !== null ? (match[1] ?? null) : null;
  }

  private async server(sessionId: string): Promise<PreviewServer> {
    const api = this.specs.get(sessionId)?.api === true;
    return {
      baseUrl: api ? '' : await this.baseUrl(sessionId),
      expiresAt: this.expiresAt.get(sessionId) ?? '',
      api,
    };
  }

  private async internalUrl(sessionId: string, spec: PreviewServerSpec): Promise<string> {
    const name = containerName(sessionId);
    if (this.preview.proxied) {
      return `http://${name}:${String(spec.port)}`;
    }
    const port = await this.publishedPort(name, spec);
    if (port === null) {
      throw new ExamRuleViolationError(NOT_RUNNING_MESSAGE);
    }
    return `http://127.0.0.1:${port}`;
  }

  private async baseUrl(sessionId: string): Promise<string> {
    const host = this.preview.publicHost;
    if (this.preview.proxied) {
      return `http://${host}:${this.preview.proxyPort}${PREVIEW_PROXY_ENTRY_PATH}/${sessionId}`;
    }
    const port = await this.publishedPort(containerName(sessionId), previewServerSpec('frontend'));
    if (port === null) {
      throw new Error('미리보기 서버 포트를 찾지 못했습니다.');
    }
    return this.preview.publicUrl(port);
  }
}
