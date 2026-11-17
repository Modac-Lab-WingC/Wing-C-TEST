import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_INTERVAL_SECONDS = 300;
const MS_PER_SECOND = 1000;
const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;
const DEFAULT_DOWNLOAD_TIMEOUT_MS = 1_800_000;

const TOKEN_PREFIX = 'PULL_TOKENS__';

export interface PullToken {
  readonly name: string;
  readonly token: string;
}

function uniqueByToken(entries: readonly PullToken[]): PullToken[] {
  const namesByToken = new Map<string, string[]>();
  for (const entry of entries) {
    namesByToken.set(entry.token, [...(namesByToken.get(entry.token) ?? []), entry.name]);
  }
  return [...namesByToken.entries()].map(([token, names]) => ({ name: names.join('·'), token }));
}

function readTokens(env: NodeJS.ProcessEnv): PullToken[] {
  const entries = Object.entries(env)
    .filter(([key]) => key.startsWith(TOKEN_PREFIX))
    .map(([key, value]) => ({ name: key.slice(TOKEN_PREFIX.length).toLowerCase(), token: (value ?? '').trim() }))
    .filter((entry) => entry.name !== '' && entry.token !== '')
    .sort((a, b) => a.name.localeCompare(b.name));
  return uniqueByToken(entries);
}

@Injectable()
export class TaskPullConfig {
  readonly baseUrl: string;
  readonly tokens: readonly PullToken[];
  readonly intervalSeconds: number;
  readonly intervalMs: number;
  readonly requestTimeoutMs: number;
  readonly downloadTimeoutMs: number;

  constructor(config: ConfigService) {
    const fallbackBaseUrl = config.get<string>('TASK_API_BASE_URL', '');
    this.baseUrl = config.get<string>('TASK_PULL_BASE_URL', fallbackBaseUrl).trim().replace(/\/+$/, '');
    this.tokens = readTokens(process.env);
    this.intervalSeconds = Number(config.get<string>('TASK_PULL_INTERVAL_SECONDS', String(DEFAULT_INTERVAL_SECONDS)));
    this.intervalMs = this.intervalSeconds * MS_PER_SECOND;
    this.requestTimeoutMs = Number(config.get<string>('TASK_API_TIMEOUT_MS', String(DEFAULT_REQUEST_TIMEOUT_MS)));
    this.downloadTimeoutMs = Number(
      config.get<string>('TASK_PULL_DOWNLOAD_TIMEOUT_MS', String(DEFAULT_DOWNLOAD_TIMEOUT_MS)),
    );
  }

  isEnabled(): boolean {
    return this.baseUrl !== '' && this.tokens.length > 0;
  }
}
