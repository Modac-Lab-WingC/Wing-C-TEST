import { resolve } from 'node:path';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { AssistantMode } from '#domain/entity/exam/exam-package.entity.js';

const DEFAULT_PACKAGES_DIR = '../../exam-packages';
const DEFAULT_DATA_DIR = '../../.exam-data';
const DEFAULT_PLATFORM = 'linux/amd64';
const DEFAULT_LOCKED_FILES = 'src/main.tsx,src/api/contract-types.ts';
const DEFAULT_IMAGE_LOAD_TIMEOUT_MS = 600_000;
const DEFAULT_TEST_TIMEOUT_MS = 300_000;
const DEFAULT_GRADE_TIMEOUT_MS = 1_200_000;

function toList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

@Injectable()
export class ExamRuntimeConfig {
  readonly packagesDir: string;
  readonly dataDir: string;
  readonly dockerPlatform: string;
  readonly lockedFiles: readonly string[];
  readonly assistantBlockedTerms: readonly string[];
  readonly assistantMode: AssistantMode;
  readonly imageLoadTimeoutMs: number;
  readonly testTimeoutMs: number;
  readonly gradeTimeoutMs: number;
  private readonly dockerHostDataDir: string;

  constructor(config: ConfigService) {
    this.packagesDir = resolve(config.get<string>('EXAM_PACKAGES_DIR', DEFAULT_PACKAGES_DIR));
    this.dataDir = resolve(config.get<string>('EXAM_DATA_DIR', DEFAULT_DATA_DIR));
    this.dockerPlatform = config.get<string>('EXAM_DOCKER_PLATFORM', DEFAULT_PLATFORM);
    this.dockerHostDataDir = config.get<string>('EXAM_DOCKER_HOST_DATA_DIR', '');
    this.lockedFiles = toList(config.get<string>('EXAM_LOCKED_FILES', DEFAULT_LOCKED_FILES));
    this.assistantBlockedTerms = toList(config.get<string>('EXAM_ASSISTANT_BLOCKED_TERMS', ''));
    this.assistantMode = config.get<string>('EXAM_ASSISTANT_MODE', 'naive') === 'honest' ? 'honest' : 'naive';
    this.imageLoadTimeoutMs = Number(
      config.get<string>('EXAM_IMAGE_LOAD_TIMEOUT_MS', String(DEFAULT_IMAGE_LOAD_TIMEOUT_MS)),
    );
    this.testTimeoutMs = Number(config.get<string>('EXAM_TEST_TIMEOUT_MS', String(DEFAULT_TEST_TIMEOUT_MS)));
    this.gradeTimeoutMs = Number(config.get<string>('EXAM_GRADE_TIMEOUT_MS', String(DEFAULT_GRADE_TIMEOUT_MS)));
  }

  toDockerHostPath(path: string): string {
    if (this.dockerHostDataDir === '' || !path.startsWith(this.dataDir)) {
      return path;
    }
    return `${this.dockerHostDataDir}${path.slice(this.dataDir.length)}`;
  }
}
