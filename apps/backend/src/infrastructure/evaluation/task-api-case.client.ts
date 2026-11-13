import { Injectable, Logger } from '@nestjs/common';

import type { CaseCatalog } from '#domain/entity/evaluation/case-catalog.entity.js';
import { TaskApiConfig } from '#infrastructure/exam/task-api.config.js';

import { parseCaseCatalog } from './case-catalog.parser.js';

@Injectable()
export class TaskApiCaseClient {
  private readonly logger = new Logger(TaskApiCaseClient.name);
  private readonly cache = new Map<string, CaseCatalog>();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly config: TaskApiConfig) {}

  async find(buildId: string): Promise<CaseCatalog | null> {
    if (!this.config.isEnabled()) {
      return null;
    }
    const cached = this.cache.get(buildId);
    if (cached !== undefined) {
      return cached;
    }
    const next = this.queue.then(() => this.fetchCatalog(buildId));
    this.queue = next.catch(() => null);
    const catalog = await next;
    if (catalog !== null) {
      this.cache.set(buildId, catalog);
    }
    return catalog;
  }

  private async fetchCatalog(buildId: string): Promise<CaseCatalog | null> {
    try {
      const response = await fetch(`${this.config.baseUrl}/builds/${encodeURIComponent(buildId)}/cases`, {
        headers: { Accept: 'application/json', Authorization: this.config.authorization() },
        signal: AbortSignal.timeout(this.config.timeoutMs),
      });
      if (!response.ok) {
        this.logger.warn(`케이스 정의를 받지 못했습니다: ${buildId} (${String(response.status)})`);
        return null;
      }
      return parseCaseCatalog(await response.json(), 'task_api');
    } catch (error) {
      this.logger.warn(`케이스 정의 요청 실패: ${buildId} (${error instanceof Error ? error.name : 'unknown'})`);
      return null;
    }
  }
}
