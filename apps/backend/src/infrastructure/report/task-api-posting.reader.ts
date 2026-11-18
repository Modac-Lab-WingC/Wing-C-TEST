import { Injectable, Logger } from '@nestjs/common';

import { asArray, asRecord, asString } from '#domain/model/common/json-value.js';
import type { ReportPosting, ReportPostingReader } from '#domain/repository/report/report-posting.repository.js';
import { TaskApiClient } from '#infrastructure/exam/task-api.client.js';
import { TaskApiConfig } from '#infrastructure/exam/task-api.config.js';

function toPosting(postingId: string, body: unknown): ReportPosting {
  const record = asRecord(body);
  return {
    postingId,
    company: asString(record.company),
    positionName: asString(record.position_name),
    competencies: asArray(record.competencies)
      .map(asRecord)
      .map((item) => ({ label: asString(item.label), primary: item.primary === true }))
      .filter((item) => item.label !== ''),
  };
}

@Injectable()
export class TaskApiPostingReader implements ReportPostingReader {
  private readonly logger = new Logger(TaskApiPostingReader.name);
  private readonly cache = new Map<string, ReportPosting | null>();

  constructor(
    private readonly config: TaskApiConfig,
    private readonly client: TaskApiClient,
  ) {}

  async postingOf(examId: string): Promise<ReportPosting | null> {
    if (!this.config.isEnabled()) {
      return null;
    }
    const cached = this.cache.get(examId);
    if (cached !== undefined) {
      return cached;
    }
    try {
      const postingId = asString(asRecord(await this.client.build(examId)).posting_id);
      const posting = postingId === '' ? null : toPosting(postingId, await this.client.posting(postingId));
      this.cache.set(examId, posting);
      return posting;
    } catch (error) {
      this.logger.warn(
        `공고 정보를 읽지 못했다 — ${examId}: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }
}
