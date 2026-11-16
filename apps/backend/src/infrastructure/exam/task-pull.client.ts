import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';

import { Injectable } from '@nestjs/common';

import { TaskApiError } from './task-api.error.js';
import { parseErrorBody } from './task-api-json.parser.js';
import { TaskPullConfig } from './task-pull.config.js';
import { parsePullBuilds, type PullBuild } from './task-pull-json.parser.js';

function failureOf(error: unknown): TaskApiError {
  if (error instanceof TaskApiError) {
    return error;
  }
  if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return new TaskApiError('timeout', '응답 시간이 초과되었습니다', null);
  }
  return new TaskApiError('unreachable', 'Task API 에 연결하지 못했습니다', null);
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function ensureOk(response: Response): Promise<void> {
  if (!response.ok) {
    const { code, message } = parseErrorBody(await readJson(response));
    throw new TaskApiError(code, message, response.status);
  }
}

function buildPath(buildId: string): string {
  return `/pull/builds/${encodeURIComponent(buildId)}`;
}

@Injectable()
export class TaskPullClient {
  constructor(private readonly config: TaskPullConfig) {}

  async builds(token: string): Promise<PullBuild[]> {
    const response = await this.send(token, '/pull/builds', { timeoutMs: this.config.requestTimeoutMs });
    return parsePullBuilds(await readJson(response));
  }

  async download(token: string, buildId: string, name: string, destination: string): Promise<void> {
    const path = `${buildPath(buildId)}/files/${encodeURIComponent(name)}`;
    const response = await this.send(token, path, { timeoutMs: this.config.downloadTimeoutMs });
    if (response.body === null) {
      throw new TaskApiError('empty_body', `파일 본문이 비어 있습니다: ${name}`, response.status);
    }
    try {
      await pipeline(Readable.fromWeb(response.body as WebReadableStream<Uint8Array>), createWriteStream(destination));
    } catch (error) {
      throw failureOf(error);
    }
  }

  async markDone(token: string, buildId: string, sumsSha256: string): Promise<void> {
    await this.send(token, `${buildPath(buildId)}/done`, {
      timeoutMs: this.config.requestTimeoutMs,
      body: JSON.stringify({ sha256sums_sha256: sumsSha256 }),
    });
  }

  private async send(
    token: string,
    path: string,
    options: { readonly timeoutMs: number; readonly body?: string },
  ): Promise<Response> {
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    try {
      const response = await fetch(`${this.config.baseUrl}${path}`, {
        method: options.body === undefined ? 'GET' : 'POST',
        headers,
        body: options.body,
        signal: AbortSignal.timeout(options.timeoutMs),
      });
      await ensureOk(response);
      return response;
    } catch (error) {
      throw failureOf(error);
    }
  }
}
