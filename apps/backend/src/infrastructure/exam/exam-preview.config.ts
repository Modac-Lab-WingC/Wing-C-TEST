import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_HOST = 'localhost';
const DEFAULT_PROXY_PORT = '8081';
const DEFAULT_TTL_SECONDS = 3600;
const DEFAULT_READY_TIMEOUT_MS = 180_000;
const DEFAULT_URL_TEMPLATE = 'http://{host}:{port}';
const PORT_RANGE_PATTERN = /^(\d+)-(\d+)$/;

function parseHostPorts(value: string): string[] {
  const match = PORT_RANGE_PATTERN.exec(value.trim());
  if (match === null) {
    return [];
  }
  const first = Number(match[1]);
  const last = Number(match[2]);
  return first > last ? [] : Array.from({ length: last - first + 1 }, (_, offset) => String(first + offset));
}

export const PREVIEW_PROXY_ENTRY_PATH = '/__wing_preview';

@Injectable()
export class ExamPreviewConfig {
  readonly publicHost: string;
  readonly network: string;
  readonly proxyPort: string;
  readonly ttlSeconds: number;
  readonly readyTimeoutMs: number;
  readonly hostPorts: readonly string[];
  private readonly urlTemplate: string;

  constructor(config: ConfigService) {
    this.publicHost = config.get<string>('EXAM_PREVIEW_HOST', DEFAULT_HOST);
    this.network = config.get<string>('EXAM_PREVIEW_NETWORK', '').trim();
    this.proxyPort = config.get<string>('EXAM_PREVIEW_PROXY_PORT', DEFAULT_PROXY_PORT);
    this.ttlSeconds = Number(config.get<string>('EXAM_PREVIEW_TTL_SECONDS', String(DEFAULT_TTL_SECONDS)));
    this.readyTimeoutMs = Number(config.get<string>('EXAM_PREVIEW_READY_TIMEOUT_MS', String(DEFAULT_READY_TIMEOUT_MS)));
    this.hostPorts = parseHostPorts(config.get<string>('EXAM_PREVIEW_PORTS', ''));
    const urlTemplate = config.get<string>('EXAM_PREVIEW_URL_TEMPLATE', '');
    this.urlTemplate = urlTemplate === '' ? DEFAULT_URL_TEMPLATE : urlTemplate;
  }

  publicUrl(port: string): string {
    return this.urlTemplate.replaceAll('{host}', this.publicHost).replaceAll('{port}', port);
  }

  get proxied(): boolean {
    return this.network !== '';
  }
}
