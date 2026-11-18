import type { CandidateReportView, ReportSummaryView } from '#application/service/report/report-views.js';
import type { ReportJob, ReportTask } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportStage } from '#domain/entity/report/report-record.entity.js';
import type { ReportStatus } from '#domain/model/report/report-status.js';
import type {
  ReportSubmissionEntry,
  ReportTimelineEvent,
  ReportTimelineKind,
} from '#domain/model/report/report-timeline.js';
import type {
  FollowUpResponse,
  RubricScoreResponse,
  SummaryScoreResponse,
} from '#presentation/dto/report/report-score-response.dto.js';
import { toFollowUps } from '#presentation/dto/report/report-follow-up-response.dto.js';
import {
  type ResultEvaluationResponse,
  resultScoreOf,
  toResultEvaluation,
} from '#presentation/dto/report/report-result-response.dto.js';
import {
  eventSummariesOf,
  type ProcessScoringResponse,
  toProcessScoringResponse,
  toProcessSummaryScores,
  toProcessTotalScore,
} from '#presentation/dto/report/report-scoring-response.dto.js';

export interface ReportSummaryResponse {
  sessionId: string;
  displayId: string;
  candidateId: string;
  status: ReportStatus;
  jobTitle: string;
  taskTitle: string;
  resultScores: SummaryScoreResponse[];
  processScores: SummaryScoreResponse[];
  processTotal: number | null;
  resultTotal: number | null;
}

export interface TimelineEventResponse {
  eventId: string;
  t: number;
  stage: ReportStage;
  kind: ReportTimelineKind;
  title: string;
  summary?: string;
  detail?: string;
}

export interface SubmissionResponse {
  eventId: string | null;
  t: number;
  stage: ReportStage;
  isFinal: boolean;
  publicPassed: number;
  publicTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
}

export interface CandidateReportResponse extends ProcessScoringResponse {
  sessionId: string;
  displayId: string;
  candidateId: string;
  status: ReportStatus;
  job: ReportJob;
  task: ReportTask;
  submissions: SubmissionResponse[];
  resultScores: RubricScoreResponse[];
  followUps: FollowUpResponse[];
  timeline: TimelineEventResponse[];
  resultEvaluation: ResultEvaluationResponse | null;
}

function toTimelineEventResponse(
  event: ReportTimelineEvent,
  summaries: ReadonlyMap<string, string>,
): TimelineEventResponse {
  const { eventId, t, stage, kind, title, detail } = event;
  const summary = summaries.get(eventId);
  return {
    eventId,
    t,
    stage,
    kind,
    title,
    ...(summary === undefined ? {} : { summary }),
    ...(detail === null ? {} : { detail }),
  };
}

function toSubmissionResponse(submission: ReportSubmissionEntry): SubmissionResponse {
  const { eventId, t, stage, isFinal, publicPassed, publicTotal, hiddenPassed, hiddenTotal } = submission;
  return { eventId, t, stage, isFinal, publicPassed, publicTotal, hiddenPassed, hiddenTotal };
}

export function toReportSummaryResponse(view: ReportSummaryView): ReportSummaryResponse {
  return {
    sessionId: view.session.sessionId,
    displayId: view.displayId,
    candidateId: view.session.candidateId,
    status: view.status,
    jobTitle: view.examInfo.job.title,
    taskTitle: view.examInfo.task.title,
    resultScores: [],
    processScores: toProcessSummaryScores(view.scoring, view.confirmation),
    processTotal: toProcessTotalScore(view.scoring, view.confirmation),
    resultTotal: resultScoreOf(view.finalScore),
  };
}

export function toCandidateReportResponse(view: CandidateReportView): CandidateReportResponse {
  const summaries = eventSummariesOf(view.scoring);
  return {
    sessionId: view.session.sessionId,
    displayId: view.displayId,
    candidateId: view.session.candidateId,
    status: view.status,
    job: view.examInfo.job,
    task: view.examInfo.task,
    submissions: view.timeline.submissions.map(toSubmissionResponse),
    resultScores: [],
    ...toProcessScoringResponse(view.scoring, view.confirmation),
    followUps: toFollowUps(view.followUps, view.timeline.events),
    timeline: view.timeline.events.map((event) => toTimelineEventResponse(event, summaries)),
    resultEvaluation: toResultEvaluation(view.result),
  };
}
