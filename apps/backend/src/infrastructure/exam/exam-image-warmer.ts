import { Injectable, Logger } from '@nestjs/common';

import type { ContainerImage } from '#domain/entity/exam/exam-package.entity.js';

import { DockerImageLoader } from './docker-image-loader.js';

const RETRY_AFTER_FAILURE_MS = 300_000;
const MS_PER_SECOND = 1000;
const MAX_ERROR_LENGTH = 300;

export type WarmState = 'ready' | 'warming';

@Injectable()
export class ExamImageWarmer {
  private readonly logger = new Logger(ExamImageWarmer.name);
  private readonly loaded = new Set<string>();
  private readonly queued = new Set<string>();
  private readonly failedAt = new Map<string, number>();
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly images: DockerImageLoader) {}

  async stateOf(images: readonly ContainerImage[]): Promise<WarmState> {
    const missing: ContainerImage[] = [];
    for (const image of images) {
      if (!(await this.isLoaded(image))) {
        missing.push(image);
      }
    }
    missing.forEach((image) => {
      this.enqueue(image);
    });
    return missing.length === 0 ? 'ready' : 'warming';
  }

  private async isLoaded(image: ContainerImage): Promise<boolean> {
    if (this.loaded.has(image.name)) {
      return true;
    }
    if (this.queued.has(image.name)) {
      return false;
    }
    const present = await this.images.isPresent(image);
    if (present) {
      this.loaded.add(image.name);
    }
    return present;
  }

  private enqueue(image: ContainerImage): void {
    const failed = this.failedAt.get(image.name);
    if (this.queued.has(image.name) || (failed !== undefined && Date.now() - failed < RETRY_AFTER_FAILURE_MS)) {
      return;
    }
    this.queued.add(image.name);
    this.queue = this.queue
      .then(async () => {
        const startedAt = Date.now();
        this.logger.log(`응시 이미지 미리 불러오기 시작: ${image.name}`);
        await this.images.ensure(image);
        this.loaded.add(image.name);
        this.failedAt.delete(image.name);
        this.logger.log(
          `응시 이미지 준비 완료: ${image.name} (${String(Math.round((Date.now() - startedAt) / MS_PER_SECOND))}s)`,
        );
      })
      .catch((error: unknown) => {
        this.failedAt.set(image.name, Date.now());
        this.logger.warn(
          `응시 이미지 불러오기 실패: ${error instanceof Error ? error.message.slice(0, MAX_ERROR_LENGTH) : String(error)}`,
        );
      })
      .finally(() => {
        this.queued.delete(image.name);
      });
  }
}
