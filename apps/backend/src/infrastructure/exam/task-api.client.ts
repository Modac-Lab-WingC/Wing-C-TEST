import { Injectable } from '@nestjs/common';

import { TaskApiConfig } from './task-api.config.js';
import { TaskApiError } from './task-api.error.js';
import {
  isListedBuild,
  parseArtifacts,
  parseBuildSummaries,
  parseErrorBody,
  parseReadmeContent,
  type TaskArtifact,
  type TaskBuildSummary,
} from './task-api-json.parser.js';

const BUILD_LIST_LIMIT = 200;

function failureOf(error: unknown): TaskApiError {
  if (error instanceof TaskApiError) {
    return error;
  }
  if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return new TaskApiError('timeout', '응답 시간이 초과되었습니다', null);
  }
  return new TaskApiError('unreachable', 'Task API 에 연결하지 못했습니다', null);
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

@Injectable()
export class TaskApiClient {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly config: TaskApiConfig) {}

  async listAvailableBuilds(): Promise<TaskBuildSummary[]> {
    const summaries = parseBuildSummaries(await this.get(`/builds?limit=${String(BUILD_LIST_LIMIT)}`));
    return summaries.filter((summary) => isListedBuild(summary, this.config.includeReview));
  }

  async artifacts(buildId: string): Promise<TaskArtifact[]> {
    return parseArtifacts(await this.get(`/builds/${encodeURIComponent(buildId)}/artifacts`));
  }

  async readme(buildId: string): Promise<string> {
    return parseReadmeContent(await this.get(`/builds/${encodeURIComponent(buildId)}/readme`));
  }

  async facilitator(buildId: string): Promise<unknown> {
    return this.get(`/builds/${encodeURIComponent(buildId)}/facilitator`);
  }

  async build(buildId: string): Promise<unknown> {
    return this.get(`/builds/${encodeURIComponent(buildId)}`);
  }

  async posting(postingId: string): Promise<unknown> {
    return this.get(`/postings/${encodeURIComponent(postingId)}`);
  }

  private get(path: string): Promise<unknown> {
    const next = this.queue.then(() => this.request(path));
    this.queue = next.catch(() => null);
    return next;
  }

  private async request(path: string): Promise<unknown> {
    try {
      const response = await fetch(`${this.config.baseUrl}${path}`, {
        headers: { Accept: 'application/json', Authorization: this.config.authorization() },
        signal: AbortSignal.timeout(this.config.timeoutMs),
      });
      const body = await readBody(response);
      if (!response.ok) {
        const { code, message } = parseErrorBody(body);
        throw new TaskApiError(code, message, response.status);
      }
      return body;
    } catch (error) {
      throw failureOf(error);
    }
  }
}
