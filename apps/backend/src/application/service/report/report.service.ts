import { Inject, Injectable } from '@nestjs/common';

import { ReportScoreReader, type ReportScores } from '#application/service/report/report-score-reader.js';
import type { CandidateReportView, ReportSummaryView } from '#application/service/report/report-views.js';
import { createUnknownExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import { formatDisplayId, orderSessionIdsByStart } from '#domain/model/report/display-id.js';
import { decideReportStatus } from '#domain/model/report/report-status.js';
import { buildReportTimeline } from '#domain/model/report/report-timeline.js';
import {
  REPORT_DISPLAY_NUMBER_REPOSITORY,
  type ReportDisplayNumberRepository,
} from '#domain/repository/report/report-display-number.repository.js';
import {
  REPORT_EXAM_INFO_REPOSITORY,
  type ReportExamInfoRepository,
} from '#domain/repository/report/report-exam-info.repository.js';
import {
  REPORT_RECORD_REPOSITORY,
  type ReportRecordRepository,
} from '#domain/repository/report/report-record.repository.js';

interface SummaryContext {
  readonly displayIds: ReadonlyMap<string, string>;
  readonly scores: ReadonlyMap<string, ReportScores>;
}

@Injectable()
export class ReportService {
  constructor(
    @Inject(REPORT_RECORD_REPOSITORY) private readonly records: ReportRecordRepository,
    @Inject(REPORT_EXAM_INFO_REPOSITORY) private readonly examInfos: ReportExamInfoRepository,
    @Inject(REPORT_DISPLAY_NUMBER_REPOSITORY) private readonly displayNumbers: ReportDisplayNumberRepository,
    private readonly scoreReader: ReportScoreReader,
  ) {}

  async listSummaries(): Promise<ReportSummaryView[]> {
    const sessions = await this.records.listSessions();
    const context: SummaryContext = {
      displayIds: await this.loadDisplayIds(sessions),
      scores: await this.scoreReader.load(sessions.map((session) => session.sessionId)),
    };
    return Promise.all(sessions.map((session) => this.toSummary(session, context)));
  }

  async getReport(sessionId: string): Promise<CandidateReportView> {
    const records = await this.records.findSessionRecords(sessionId);
    if (records === null) {
      throw new ReportSessionNotFoundError(sessionId);
    }
    const context: SummaryContext = {
      displayIds: await this.loadDisplayIds(await this.records.listSessions()),
      scores: await this.scoreReader.load([sessionId]),
    };
    const summary = await this.toSummary(records.session, context);
    const result = await this.scoreReader.finalSubmission(sessionId);
    return { ...summary, timeline: buildReportTimeline(records), followUps: records.followUps, result };
  }

  private async loadDisplayIds(sessions: readonly ReportSessionRecord[]): Promise<ReadonlyMap<string, string>> {
    const numbers = await this.displayNumbers.ensureNumbers(orderSessionIdsByStart(sessions), new Date());
    return new Map([...numbers].map(([sessionId, displayNumber]) => [sessionId, formatDisplayId(displayNumber)]));
  }

  private async toSummary(session: ReportSessionRecord, context: SummaryContext): Promise<ReportSummaryView> {
    const examInfo = await this.examInfos.findByExamId(session.examId);
    const { scoring, confirmation, finalScore } = context.scores.get(session.sessionId) ?? ReportScoreReader.empty();
    return {
      session,
      displayId: context.displayIds.get(session.sessionId) ?? session.sessionId,
      status: decideReportStatus(session, scoring?.status === 'scored', confirmation !== null),
      examInfo: examInfo ?? createUnknownExamInfo(session.examId),
      scoring,
      confirmation,
      finalScore,
    };
  }
}
