import { Inject, Injectable, Logger, type OnApplicationBootstrap, type OnModuleDestroy } from '@nestjs/common';

import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';

import { ExamRuntimeConfig } from './exam-runtime.config.js';

const FIRST_RUN_DELAY_MS = 5_000;

@Injectable()
export class ExamImageWarmScheduler implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(ExamImageWarmScheduler.name);
  private timers: NodeJS.Timeout[] = [];

  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    private readonly runtime: ExamRuntimeConfig,
  ) {}

  onApplicationBootstrap(): void {
    if (this.runtime.imageWarmIntervalMs <= 0) {
      return;
    }
    const first = setTimeout(() => void this.warmNow(), FIRST_RUN_DELAY_MS);
    const repeat = setInterval(() => void this.warmNow(), this.runtime.imageWarmIntervalMs);
    first.unref();
    repeat.unref();
    this.timers = [first, repeat];
  }

  onModuleDestroy(): void {
    this.timers.forEach((timer) => {
      clearTimeout(timer);
    });
    this.timers = [];
  }

  async warmNow(): Promise<void> {
    try {
      const warming = (await this.packages.list()).filter((entry) => entry.availability === 'warming');
      if (warming.length > 0) {
        this.logger.log(`응시 이미지 준비 대기: ${warming.map((entry) => entry.id).join(', ')}`);
      }
    } catch (error) {
      this.logger.warn(`응시 이미지 점검 실패: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
