import { Injectable, Logger } from '@nestjs/common';

import { ExamSourceUnavailableError } from '#domain/entity/exam/exam-source-unavailable.error.js';
import {
  type CachedTaskBuild,
  TaskBuildCache,
  type TaskBuildContent,
  type TaskBuildHeader,
} from '#infrastructure/persistence/exam/task-build-cache.js';

import { TaskApiClient } from './task-api.client.js';
import { TaskApiConfig } from './task-api.config.js';
import { TaskApiError } from './task-api.error.js';
import {
  candidateHashes,
  isFinalStatus,
  isListedStatus,
  newestPerCommonId,
  type TaskBuildSummary,
} from './task-api-json.parser.js';

const REVIEW_REFRESH_MS = 600_000;

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function toHeader(summary: TaskBuildSummary): TaskBuildHeader {
  return {
    buildId: summary.buildId,
    commonId: summary.commonId,
    seq: summary.seq,
    status: summary.status,
    title: summary.title,
    templateRef: summary.templateRef,
    careerLevel: summary.careerLevel,
  };
}

function isFresh(build: CachedTaskBuild, now: number): boolean {
  if (isFinalStatus(build.status)) {
    return true;
  }
  return build.fetchedAt !== null && now - build.fetchedAt.getTime() < REVIEW_REFRESH_MS;
}

@Injectable()
export class TaskBuildCatalog {
  private readonly logger = new Logger(TaskBuildCatalog.name);

  constructor(
    private readonly config: TaskApiConfig,
    private readonly client: TaskApiClient,
    private readonly cache: TaskBuildCache,
  ) {}

  async current(): Promise<CachedTaskBuild[]> {
    try {
      const summaries = await this.client.listAvailableBuilds();
      return await this.cache.syncHeaders(newestPerCommonId(summaries).map(toHeader));
    } catch (error) {
      this.logger.warn(`Task API 빌드 목록을 못 받아 캐시만 씁니다: ${describe(error)}`);
      return newestPerCommonId((await this.cache.findAll()).filter((build) => this.isListed(build)));
    }
  }

  async find(buildId: string): Promise<CachedTaskBuild | null> {
    const cached = await this.cache.find(buildId);
    if (cached !== null) {
      return this.isListed(cached) ? cached : null;
    }
    const summaries = await this.unavailableOnFailure(buildId, () => this.client.listAvailableBuilds());
    const summary = summaries.find((build) => build.buildId === buildId);
    if (summary === undefined) {
      return null;
    }
    const [synced] = await this.cache.syncHeaders([toHeader(summary)]);
    return synced ?? null;
  }

  async content(build: CachedTaskBuild): Promise<TaskBuildContent> {
    if (build.content !== null && isFresh(build, Date.now())) {
      return build.content;
    }
    try {
      const content = await this.fetchContent(build.buildId);
      await this.cache.saveContent(build.buildId, content);
      return content;
    } catch (error) {
      if (build.content !== null) {
        this.logger.warn(`빌드 ${build.buildId} 내용을 새로 받지 못해 캐시를 씁니다: ${describe(error)}`);
        return build.content;
      }
      throw this.toUnavailable(build.buildId, error);
    }
  }

  async candidateHashes(build: CachedTaskBuild): Promise<readonly string[] | null> {
    if (build.candidateHashes !== null) {
      return build.candidateHashes;
    }
    try {
      const hashes = candidateHashes(await this.client.artifacts(build.buildId));
      await this.cache.saveCandidateHashes(build.buildId, hashes);
      return hashes;
    } catch (error) {
      this.logger.warn(`빌드 ${build.buildId} 산출물 해시를 받지 못했습니다: ${describe(error)}`);
      return null;
    }
  }

  private async fetchContent(buildId: string): Promise<TaskBuildContent> {
    const readme = await this.client.readme(buildId);
    if (readme === '') {
      throw new TaskApiError('readme_empty', 'README 내용이 비어 있습니다', null);
    }
    return { readme, facilitator: await this.client.facilitator(buildId) };
  }

  private isListed(build: CachedTaskBuild): boolean {
    return isListedStatus(build.status, this.config.includeReview);
  }

  private async unavailableOnFailure<T>(buildId: string, work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      throw this.toUnavailable(buildId, error);
    }
  }

  private toUnavailable(buildId: string, error: unknown): unknown {
    return error instanceof TaskApiError ? new ExamSourceUnavailableError(buildId, error.message) : error;
  }
}
