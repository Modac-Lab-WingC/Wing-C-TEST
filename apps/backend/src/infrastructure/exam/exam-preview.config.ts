import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_HOST = 'localhost';
const DEFAULT_TTL_SECONDS = 3600;
const DEFAULT_READY_TIMEOUT_MS = 180_000;

@Injectable()
export class ExamPreviewConfig {
  readonly publicHost: string;
  readonly ttlSeconds: number;
  readonly readyTimeoutMs: number;

  constructor(config: ConfigService) {
    this.publicHost = config.get<string>('EXAM_PREVIEW_HOST', DEFAULT_HOST);
    this.ttlSeconds = Number(config.get<string>('EXAM_PREVIEW_TTL_SECONDS', String(DEFAULT_TTL_SECONDS)));
    this.readyTimeoutMs = Number(config.get<string>('EXAM_PREVIEW_READY_TIMEOUT_MS', String(DEFAULT_READY_TIMEOUT_MS)));
  }
}
