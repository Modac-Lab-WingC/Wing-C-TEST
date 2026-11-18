import type { EvaluationScore } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { ReportExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportFollowUpRecord, ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';
import type { ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import type { AnnotatedSubmission } from '#domain/model/evaluation/case-annotation.js';
import type { ReportStatus } from '#domain/model/report/report-status.js';
import type { ReportTimeline } from '#domain/model/report/report-timeline.js';

export interface ReportSummaryView {
  readonly session: ReportSessionRecord;
  readonly displayId: string;
  readonly status: ReportStatus;
  readonly examInfo: ReportExamInfo;
  readonly scoring: ProcessScoringRecord | null;
  readonly confirmation: ScoreConfirmationRecord | null;
  readonly finalScore: EvaluationScore | null;
}

export interface CandidateReportView extends ReportSummaryView {
  readonly timeline: ReportTimeline;
  readonly followUps: readonly ReportFollowUpRecord[];
  readonly result: AnnotatedSubmission | null;
}
