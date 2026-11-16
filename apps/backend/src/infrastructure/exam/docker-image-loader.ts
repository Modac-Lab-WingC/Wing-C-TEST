import { Injectable, Logger } from '@nestjs/common';

import type { ContainerImage } from '#domain/entity/exam/exam-package.entity.js';

import { runDocker } from './docker-cli.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';

@Injectable()
export class DockerImageLoader {
  private readonly logger = new Logger(DockerImageLoader.name);
  private readonly loadingImages = new Map<string, Promise<void>>();

  constructor(private readonly config: ExamRuntimeConfig) {}

  ensure(image: ContainerImage): Promise<void> {
    const pending = this.loadingImages.get(image.name) ?? this.loadOnce(image);
    this.loadingImages.set(image.name, pending);
    return pending.catch((error: unknown) => {
      this.loadingImages.delete(image.name);
      throw error;
    });
  }

  async isPresent(image: ContainerImage): Promise<boolean> {
    if (this.loadingImages.has(image.name)) {
      return false;
    }
    return (await runDocker(['image', 'inspect', image.name], this.config.testTimeoutMs)).code === 0;
  }

  private async loadOnce(image: ContainerImage): Promise<void> {
    const inspected = await runDocker(['image', 'inspect', image.name], this.config.testTimeoutMs);
    if (inspected.code === 0) {
      return;
    }
    this.logger.log(`이미지 불러오는 중: ${image.name}`);
    const loaded = await runDocker(['load', '-i', image.archivePath], this.config.imageLoadTimeoutMs);
    if (loaded.code !== 0) {
      throw new Error(`이미지를 불러오지 못했습니다 (${image.name}): ${loaded.stderr}`);
    }
  }
}
