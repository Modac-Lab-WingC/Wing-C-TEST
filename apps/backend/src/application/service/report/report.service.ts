import { Inject, Injectable } from '@nestjs/common';

import type { CandidateReportView, ReportSummaryView } from '#application/service/report/report-views.js';
import { createUnknownExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import { assignDisplayIds } from '#domain/model/report/display-id.js';
import { decideReportStatus } from '#domain/model/report/report-status.js';
import { buildReportTimeline } from '#domain/model/report/report-timeline.js';
import {
  REPORT_EXAM_INFO_REPOSITORY,
  type ReportExamInfoRepository,
} from '#domain/repository/report/report-exam-info.repository.js';
import {
  REPORT_RECORD_REPOSITORY,
  type ReportRecordRepository,
} from '#domain/repository/report/report-record.repository.js';

@Injectable()
export class ReportService {
  constructor(
    @Inject(REPORT_RECORD_REPOSITORY) private readonly records: ReportRecordRepository,
    @Inject(REPORT_EXAM_INFO_REPOSITORY) private readonly examInfos: ReportExamInfoRepository,
  ) {}

  async listSummaries(): Promise<ReportSummaryView[]> {
    const sessions = await this.records.listSessions();
    const displayIds = assignDisplayIds(sessions);
    return Promise.all(sessions.map((session) => this.toSummary(session, displayIds)));
  }

  async getReport(sessionId: string): Promise<CandidateReportView> {
    const records = await this.records.findSessionRecords(sessionId);
    if (records === null) {
      throw new ReportSessionNotFoundError(sessionId);
    }
    const displayIds = assignDisplayIds(await this.records.listSessions());
    const summary = await this.toSummary(records.session, displayIds);
    return { ...summary, timeline: buildReportTimeline(records) };
  }

  private async toSummary(session: ReportSessionRecord, displayIds: Map<string, string>): Promise<ReportSummaryView> {
    const examInfo = await this.examInfos.findByExamId(session.examId);
    return {
      session,
      displayId: displayIds.get(session.sessionId) ?? session.sessionId,
      status: decideReportStatus(session),
      examInfo: examInfo ?? createUnknownExamInfo(session.examId),
    };
  }
}
