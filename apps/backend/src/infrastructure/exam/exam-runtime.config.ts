import { resolve } from 'node:path';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { AssistantMode } from '#domain/entity/exam/exam-package.entity.js';

const DEFAULT_PACKAGES_DIR = '../../exam-packages';
const DEFAULT_PLATFORM = 'linux/amd64';
const DEFAULT_LOCKED_FILES = 'src/main.tsx,src/api/contract-types.ts';
const DEFAULT_DISCOVERABLE_SECTIONS = '요구 사항,공개 수용 기준,화면·API 계약,API 계약';
const DEFAULT_IMAGE_LOAD_TIMEOUT_MS = 1_800_000;
const DEFAULT_IMAGE_WARM_INTERVAL_SECONDS = 3600;
const MS_PER_SECOND = 1000;
const DEFAULT_TEST_TIMEOUT_MS = 300_000;
const DEFAULT_GRADE_TIMEOUT_MS = 1_200_000;
const DEFAULT_CONTAINER_MEMORY = '2g';
const DEFAULT_CONTAINER_CPUS = '2';
const DEFAULT_CONTAINER_PIDS_LIMIT = '512';

function containerLimits(config: ConfigService): string[] {
  const memory = config.get<string>('EXAM_CONTAINER_MEMORY', DEFAULT_CONTAINER_MEMORY);
  return [
    '--memory',
    memory,
    '--memory-swap',
    memory,
    '--cpus',
    config.get<string>('EXAM_CONTAINER_CPUS', DEFAULT_CONTAINER_CPUS),
    '--pids-limit',
    config.get<string>('EXAM_CONTAINER_PIDS_LIMIT', DEFAULT_CONTAINER_PIDS_LIMIT),
    '--cap-drop',
    'ALL',
    '--security-opt',
    'no-new-privileges',
  ];
}

function toList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

@Injectable()
export class ExamRuntimeConfig {
  readonly packagesDir: string;
  readonly dockerPlatform: string;
  readonly lockedFiles: readonly string[];
  readonly assistantBlockedTerms: readonly string[];
  readonly assistantMode: AssistantMode;
  readonly readmeDiscoverableSections: readonly string[];
  readonly imageLoadTimeoutMs: number;
  readonly imageWarmIntervalMs: number;
  readonly testTimeoutMs: number;
  readonly gradeTimeoutMs: number;
  readonly requireDoneMarker: boolean;
  readonly containerLimitArgs: readonly string[];

  constructor(config: ConfigService) {
    this.packagesDir = resolve(config.get<string>('EXAM_PACKAGES_DIR', DEFAULT_PACKAGES_DIR));
    this.dockerPlatform = config.get<string>('EXAM_DOCKER_PLATFORM', DEFAULT_PLATFORM);
    this.lockedFiles = toList(config.get<string>('EXAM_LOCKED_FILES', DEFAULT_LOCKED_FILES));
    this.assistantBlockedTerms = toList(config.get<string>('EXAM_ASSISTANT_BLOCKED_TERMS', ''));
    this.assistantMode = config.get<string>('EXAM_ASSISTANT_MODE', 'naive') === 'honest' ? 'honest' : 'naive';
    this.readmeDiscoverableSections = toList(
      config.get<string>('EXAM_README_DISCOVERABLE_SECTIONS', DEFAULT_DISCOVERABLE_SECTIONS),
    );
    this.imageWarmIntervalMs =
      Number(config.get<string>('EXAM_IMAGE_WARM_INTERVAL_SECONDS', String(DEFAULT_IMAGE_WARM_INTERVAL_SECONDS))) *
      MS_PER_SECOND;
    this.imageLoadTimeoutMs = Number(
      config.get<string>('EXAM_IMAGE_LOAD_TIMEOUT_MS', String(DEFAULT_IMAGE_LOAD_TIMEOUT_MS)),
    );
    this.testTimeoutMs = Number(config.get<string>('EXAM_TEST_TIMEOUT_MS', String(DEFAULT_TEST_TIMEOUT_MS)));
    this.gradeTimeoutMs = Number(config.get<string>('EXAM_GRADE_TIMEOUT_MS', String(DEFAULT_GRADE_TIMEOUT_MS)));
    this.requireDoneMarker = config.get<string>('EXAM_PACKAGES_REQUIRE_DONE', 'true').trim().toLowerCase() !== 'false';
    this.containerLimitArgs = containerLimits(config);
  }
}
