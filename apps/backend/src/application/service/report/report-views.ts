import type { ReportExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';
import type { ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import type { ReportStatus } from '#domain/model/report/report-status.js';
import type { ReportTimeline } from '#domain/model/report/report-timeline.js';

export interface ReportSummaryView {
  readonly session: ReportSessionRecord;
  readonly displayId: string;
  readonly status: ReportStatus;
  readonly examInfo: ReportExamInfo;
  readonly scoring: ProcessScoringRecord | null;
  readonly confirmation: ScoreConfirmationRecord | null;
}

export interface CandidateReportView extends ReportSummaryView {
  readonly timeline: ReportTimeline;
}
