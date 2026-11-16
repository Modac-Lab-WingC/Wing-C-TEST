import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable, Logger, type OnApplicationBootstrap, type OnModuleDestroy } from '@nestjs/common';

import { ExamImageWarmScheduler } from './exam-image-warm-scheduler.js';
import { parseSha256Sums, pathExists, sha256Of } from './file-digests.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { TaskPullClient } from './task-pull.client.js';
import { TaskPullConfig } from './task-pull.config.js';
import { deliveryFolderName, type PullBuild, type PullFile } from './task-pull-json.parser.js';

const SUMS_FILE = 'SHA256SUMS';
const DONE_MARKER = '.done';

async function hasSize(path: string, sizeBytes: number): Promise<boolean> {
  try {
    return (await stat(path)).size === sizeBytes;
  } catch {
    return false;
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export class TaskPullPoller implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(TaskPullPoller.name);
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<void> | null = null;

  constructor(
    private readonly config: TaskPullConfig,
    private readonly client: TaskPullClient,
    private readonly runtime: ExamRuntimeConfig,
    private readonly warmScheduler: ExamImageWarmScheduler,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.config.isEnabled()) {
      return;
    }
    this.logger.log(
      `Task API pull 시작: 토큰 ${String(this.config.tokens.length)}개, ${String(this.config.intervalSeconds)}초마다`,
    );
    void this.pollOnce();
    this.timer = setInterval(() => void this.pollOnce(), this.config.intervalMs);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  pollOnce(): Promise<void> {
    this.running ??= this.pollAll().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async pollAll(): Promise<void> {
    let received = false;
    for (const { name, token } of this.config.tokens) {
      const label = `받는 곳 ${name}`;
      try {
        const builds = await this.client.builds(token);
        for (const build of builds) {
          received = (await this.receive(token, build, label)) || received;
        }
      } catch (error) {
        this.logger.warn(`${label} 빌드 목록을 받지 못했습니다: ${errorText(error)}`);
      }
    }
    if (received) {
      void this.warmScheduler.warmNow();
    }
  }

  private async receive(token: string, build: PullBuild, label: string): Promise<boolean> {
    const folder = join(this.runtime.packagesDir, deliveryFolderName(build));
    const roleDir = join(folder, build.role);
    let received = false;
    try {
      if (!(await this.isReceived(roleDir, build))) {
        await this.download(token, build, folder, roleDir);
        this.logger.log(`${build.buildId}/${build.role} 받음 → ${roleDir}`);
        received = true;
      }
      if (!build.delivered) {
        await this.client.markDone(token, build.buildId, build.sumsSha256);
        this.logger.log(`${build.buildId}/${build.role} 받았음 알림`);
      }
    } catch (error) {
      this.logger.warn(`${label} ${build.buildId}/${build.role} 받기 실패: ${errorText(error)}`);
    }
    return received;
  }

  private async isReceived(roleDir: string, build: PullBuild): Promise<boolean> {
    if (!(await pathExists(join(roleDir, DONE_MARKER)))) {
      return false;
    }
    try {
      if ((await sha256Of(join(roleDir, SUMS_FILE))) !== build.sumsSha256) {
        return false;
      }
    } catch {
      return false;
    }
    for (const file of build.files) {
      if (!(await hasSize(join(roleDir, file.name), file.sizeBytes))) {
        return false;
      }
    }
    return true;
  }

  private async download(token: string, build: PullBuild, folder: string, roleDir: string): Promise<void> {
    const staging = join(folder, `.${build.role}.pulling`);
    await rm(staging, { recursive: true, force: true });
    await mkdir(staging, { recursive: true });
    try {
      await this.client.download(token, build.buildId, SUMS_FILE, join(staging, SUMS_FILE));
      const sumsHash = await sha256Of(join(staging, SUMS_FILE));
      if (sumsHash !== build.sumsSha256) {
        throw new Error('SHA256SUMS 해시가 목록과 다릅니다');
      }
      const sums = parseSha256Sums(await readFile(join(staging, SUMS_FILE), 'utf8'));
      for (const file of build.files) {
        await this.client.download(token, build.buildId, file.name, join(staging, file.name));
        await this.verify(staging, file, sums);
      }
      await writeFile(join(staging, DONE_MARKER), '');
      await rm(roleDir, { recursive: true, force: true });
      await rename(staging, roleDir);
    } catch (error) {
      await rm(staging, { recursive: true, force: true });
      throw error;
    }
  }

  private async verify(staging: string, file: PullFile, sums: ReadonlyMap<string, string>): Promise<void> {
    const path = join(staging, file.name);
    if (!(await hasSize(path, file.sizeBytes))) {
      throw new Error(`크기가 목록과 다릅니다: ${file.name}`);
    }
    const hash = await sha256Of(path);
    if (hash !== file.sha256 || hash !== sums.get(file.name)) {
      throw new Error(`해시가 목록·SHA256SUMS 와 다릅니다: ${file.name}`);
    }
  }
}
