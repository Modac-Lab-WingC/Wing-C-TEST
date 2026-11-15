import { Inject, Injectable } from '@nestjs/common';

import { problemDocumentOf } from '#application/service/exam/problem-view.js';
import { requireSessionContext } from '#application/service/exam/session-access.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import { buildReportTimeline } from '#domain/model/report/report-timeline.js';
import type { ScoringInput } from '#domain/model/scoring/scoring-input.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import {
  REPORT_RECORD_REPOSITORY,
  type ReportRecordRepository,
} from '#domain/repository/report/report-record.repository.js';
import { SCORING_LEVEL_READER, type ScoringLevelReader } from '#domain/repository/scoring/scoring-level.repository.js';

@Injectable()
export class ScoringInputCollector {
  constructor(
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(REPORT_RECORD_REPOSITORY) private readonly records: ReportRecordRepository,
    @Inject(SCORING_LEVEL_READER) private readonly levels: ScoringLevelReader,
  ) {}

  async collect(sessionId: string): Promise<ScoringInput> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const records = await this.records.findSessionRecords(sessionId);
    if (records === null) {
      throw new ReportSessionNotFoundError(sessionId);
    }
    return {
      sessionId,
      examId: exam.id,
      level: this.levels.levelOf(exam.id),
      timeline: buildReportTimeline(records).events,
      requirements: problemDocumentOf(exam),
      traps: exam.evaluationTraps,
    };
  }
}
