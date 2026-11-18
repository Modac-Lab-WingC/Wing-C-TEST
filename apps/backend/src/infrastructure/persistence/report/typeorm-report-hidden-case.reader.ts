import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager, In } from 'typeorm';

import type { TrapCaseResult } from '#domain/model/report/trap-case-scoring.js';
import type { ReportHiddenCaseReader } from '#domain/repository/report/report-hidden-case.repository.js';
import { parseHiddenCases } from '#infrastructure/persistence/evaluation/evaluation-submission.parser.js';
import { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';

@Injectable()
export class TypeOrmReportHiddenCaseReader implements ReportHiddenCaseReader {
  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  async finalHiddenCases(sessionIds: readonly string[]): Promise<ReadonlyMap<string, readonly TrapCaseResult[]>> {
    if (sessionIds.length === 0) {
      return new Map();
    }
    const rows = await this.manager.find(ExamSubmissionOrmEntity, {
      select: { id: true, sessionId: true, submittedAt: true, gradeResult: true },
      where: { sessionId: In([...sessionIds]), isFinal: true },
      order: { submittedAt: 'ASC', id: 'ASC' },
    });
    return new Map(rows.map((row) => [row.sessionId, parseHiddenCases(row.gradeResult)]));
  }
}
