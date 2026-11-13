import { Injectable } from '@nestjs/common';

import type { ReportSessionRecord, ReportSessionRecords } from '#domain/entity/report/report-record.entity.js';
import type { ReportRecordRepository } from '#domain/repository/report/report-record.repository.js';
import { ExamLogRowsLoader } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';

import { ExamBuildLookup } from './exam-build-lookup.js';
import { toReportActivities, toReportSession, toReportSubmission } from './report-activity.mapper.js';

@Injectable()
export class TypeOrmReportRecordRepository implements ReportRecordRepository {
  constructor(
    private readonly loader: ExamLogRowsLoader,
    private readonly builds: ExamBuildLookup,
  ) {}

  async listSessions(): Promise<ReportSessionRecord[]> {
    const rows = await this.loader.listSessions({ examId: null });
    return rows.map(toReportSession);
  }

  async findSessionRecords(sessionId: string): Promise<ReportSessionRecords | null> {
    const rows = await this.loader.load(sessionId);
    if (rows === null) {
      return null;
    }
    const build = (await this.builds.loadIndex()).find(rows.session.examId);
    return {
      session: toReportSession(rows.session),
      submissions: rows.submissions.map(toReportSubmission),
      activities: toReportActivities(rows, build?.materialTitles ?? new Map()),
    };
  }
}
