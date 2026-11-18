import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, QueryFailedError, Repository } from 'typeorm';

import type {
  ConfirmedCriterionScore,
  NewScoreConfirmation,
  ScoreConfirmationRecord,
} from '#domain/entity/report/score-confirmation.entity.js';
import type { ScoreConfirmationRepository } from '#domain/repository/report/score-confirmation.repository.js';

import { ScoreConfirmationOrmEntity } from './score-confirmation.orm-entity.js';

const MAX_APPEND_ATTEMPTS = 3;
const DUPLICATE_ENTRY = 'ER_DUP_ENTRY';

function toRecord(row: ScoreConfirmationOrmEntity): ScoreConfirmationRecord {
  return {
    sessionId: row.sessionId,
    version: row.version,
    scoringVersion: row.scoringVersion,
    scores: (Array.isArray(row.scores) ? row.scores : []) as ConfirmedCriterionScore[],
    confirmedAt: row.confirmedAt,
  };
}

function isDuplicateEntry(error: unknown): boolean {
  return error instanceof QueryFailedError && (error.driverError as { code?: string }).code === DUPLICATE_ENTRY;
}

@Injectable()
export class TypeOrmScoreConfirmationRepository implements ScoreConfirmationRepository {
  constructor(
    @InjectRepository(ScoreConfirmationOrmEntity) private readonly rows: Repository<ScoreConfirmationOrmEntity>,
  ) {}

  async append(confirmation: NewScoreConfirmation): Promise<ScoreConfirmationRecord> {
    for (let attempt = 1; ; attempt += 1) {
      try {
        const current = await this.rows.maximum('version', { sessionId: confirmation.sessionId });
        const row = this.rows.create({
          ...confirmation,
          scores: [...confirmation.scores],
          version: (current ?? 0) + 1,
        });
        return toRecord(await this.rows.save(row));
      } catch (error) {
        if (!isDuplicateEntry(error) || attempt >= MAX_APPEND_ATTEMPTS) {
          throw error;
        }
      }
    }
  }

  async latestBySession(sessionIds: readonly string[]): Promise<ReadonlyMap<string, ScoreConfirmationRecord>> {
    if (sessionIds.length === 0) {
      return new Map();
    }
    const rows = await this.rows.find({ where: { sessionId: In([...sessionIds]) }, order: { version: 'ASC' } });
    return new Map(rows.map((row) => [row.sessionId, toRecord(row)]));
  }
}
