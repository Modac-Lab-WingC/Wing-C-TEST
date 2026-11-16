import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_HOST = 'localhost';
const DEFAULT_PROXY_PORT = '8081';
const DEFAULT_TTL_SECONDS = 3600;
const DEFAULT_READY_TIMEOUT_MS = 180_000;

export const PREVIEW_PROXY_ENTRY_PATH = '/__wing_preview';

@Injectable()
export class ExamPreviewConfig {
  readonly publicHost: string;
  readonly network: string;
  readonly proxyPort: string;
  readonly ttlSeconds: number;
  readonly readyTimeoutMs: number;

  constructor(config: ConfigService) {
    this.publicHost = config.get<string>('EXAM_PREVIEW_HOST', DEFAULT_HOST);
    this.network = config.get<string>('EXAM_PREVIEW_NETWORK', '').trim();
    this.proxyPort = config.get<string>('EXAM_PREVIEW_PROXY_PORT', DEFAULT_PROXY_PORT);
    this.ttlSeconds = Number(config.get<string>('EXAM_PREVIEW_TTL_SECONDS', String(DEFAULT_TTL_SECONDS)));
    this.readyTimeoutMs = Number(config.get<string>('EXAM_PREVIEW_READY_TIMEOUT_MS', String(DEFAULT_READY_TIMEOUT_MS)));
  }

  get proxied(): boolean {
    return this.network !== '';
  }
}
