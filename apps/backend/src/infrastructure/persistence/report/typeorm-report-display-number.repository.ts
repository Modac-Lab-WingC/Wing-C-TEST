import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import type { ReportDisplayNumberRepository } from '#domain/repository/report/report-display-number.repository.js';

import { ReportDisplayNumberOrmEntity } from './report-display-number.orm-entity.js';

function toNumberMap(rows: ReportDisplayNumberOrmEntity[]): ReadonlyMap<string, number> {
  return new Map(rows.map((row) => [row.sessionId, row.displayNumber]));
}

@Injectable()
export class TypeOrmReportDisplayNumberRepository implements ReportDisplayNumberRepository {
  constructor(
    @InjectRepository(ReportDisplayNumberOrmEntity) private readonly rows: Repository<ReportDisplayNumberOrmEntity>,
  ) {}

  async ensureNumbers(orderedSessionIds: readonly string[], assignedAt: Date): Promise<ReadonlyMap<string, number>> {
    if (orderedSessionIds.length === 0) {
      return new Map();
    }
    const existing = await this.findRows(orderedSessionIds);
    const numbered = new Set(existing.map((row) => row.sessionId));
    const missing = orderedSessionIds.filter((sessionId) => !numbered.has(sessionId));
    if (missing.length === 0) {
      return toNumberMap(existing);
    }
    await this.rows
      .createQueryBuilder()
      .insert()
      .into(ReportDisplayNumberOrmEntity)
      .values(missing.map((sessionId) => ({ sessionId, assignedAt })))
      .orIgnore()
      .execute();
    return toNumberMap(await this.findRows(orderedSessionIds));
  }

  private findRows(sessionIds: readonly string[]): Promise<ReportDisplayNumberOrmEntity[]> {
    return this.rows.findBy({ sessionId: In([...sessionIds]) });
  }
}
