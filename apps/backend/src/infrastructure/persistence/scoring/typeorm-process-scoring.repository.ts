import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, QueryFailedError, Repository } from 'typeorm';

import type {
  NewProcessScoring,
  ProcessScoringRecord,
  ProcessScoringStatus,
} from '#domain/entity/scoring/process-scoring.entity.js';
import { asArray } from '#domain/model/common/json-value.js';
import { parseScoringLevel } from '#domain/model/scoring/scoring-input.js';
import type { ScoringResult } from '#domain/model/scoring/scoring-result.js';
import type { ProcessScoringRepository } from '#domain/repository/scoring/process-scoring.repository.js';

import { ProcessScoringOrmEntity } from './process-scoring.orm-entity.js';

const MAX_APPEND_ATTEMPTS = 3;
const DUPLICATE_ENTRY = 'ER_DUP_ENTRY';

function toStatus(value: string): ProcessScoringStatus {
  return value === 'scored' ? 'scored' : 'failed';
}

function toTexts(value: unknown): string[] {
  return asArray(value).filter((item): item is string => typeof item === 'string');
}

function toRecord(row: ProcessScoringOrmEntity): ProcessScoringRecord {
  return {
    sessionId: row.sessionId,
    version: row.version,
    status: toStatus(row.status),
    level: parseScoringLevel(row.level),
    model: row.model,
    promptVersion: row.promptVersion,
    rubricVersion: row.rubricVersion,
    result: (row.result ?? null) as ScoringResult | null,
    errors: toTexts(row.errors),
    warnings: toTexts(row.warnings),
    rawResponse: row.rawResponse,
    requestedAt: row.requestedAt,
    durationMs: row.durationMs,
    createdAt: row.createdAt,
  };
}

function isDuplicateEntry(error: unknown): boolean {
  return error instanceof QueryFailedError && (error.driverError as { code?: string }).code === DUPLICATE_ENTRY;
}

@Injectable()
export class TypeOrmProcessScoringRepository implements ProcessScoringRepository {
  constructor(@InjectRepository(ProcessScoringOrmEntity) private readonly rows: Repository<ProcessScoringOrmEntity>) {}

  async append(scoring: NewProcessScoring): Promise<ProcessScoringRecord> {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await this.insertNextVersion(scoring);
      } catch (error) {
        if (!isDuplicateEntry(error) || attempt >= MAX_APPEND_ATTEMPTS) {
          throw error;
        }
      }
    }
  }

  async latest(sessionId: string): Promise<ProcessScoringRecord | null> {
    const row = await this.rows.findOne({ where: { sessionId }, order: { version: 'DESC' } });
    return row === null ? null : toRecord(row);
  }

  async latestBySession(sessionIds: readonly string[]): Promise<ReadonlyMap<string, ProcessScoringRecord>> {
    if (sessionIds.length === 0) {
      return new Map();
    }
    const rows = await this.rows.find({ where: { sessionId: In([...sessionIds]) }, order: { version: 'ASC' } });
    return new Map(rows.map((row) => [row.sessionId, toRecord(row)]));
  }

  private async insertNextVersion(scoring: NewProcessScoring): Promise<ProcessScoringRecord> {
    const current = await this.rows.maximum('version', { sessionId: scoring.sessionId });
    const row = this.rows.create({
      ...scoring,
      result: scoring.result,
      errors: [...scoring.errors],
      warnings: [...scoring.warnings],
      version: (current ?? 0) + 1,
      createdAt: new Date(),
    });
    return toRecord(await this.rows.save(row));
  }
}
