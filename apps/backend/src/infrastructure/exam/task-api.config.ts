import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_TIMEOUT_MS = 15_000;

@Injectable()
export class TaskApiConfig {
  readonly baseUrl: string;
  readonly username: string;
  readonly password: string;
  readonly timeoutMs: number;
  readonly includeReview: boolean;

  constructor(config: ConfigService) {
    this.baseUrl = config.get<string>('TASK_API_BASE_URL', '').trim().replace(/\/+$/, '');
    this.username = config.get<string>('TASK_API_USERNAME', '');
    this.password = config.get<string>('TASK_API_PASSWORD', '');
    this.timeoutMs = Number(config.get<string>('TASK_API_TIMEOUT_MS', String(DEFAULT_TIMEOUT_MS)));
    this.includeReview = config.get<string>('TASK_API_INCLUDE_REVIEW', 'false').trim().toLowerCase() === 'true';
  }

  isEnabled(): boolean {
    return this.baseUrl !== '';
  }

  authorization(): string {
    return `Basic ${Buffer.from(`${this.username}:${this.password}`).toString('base64')}`;
  }
}
