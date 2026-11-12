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
  AiScoringResponse,
  ConfirmedScoreResponse,
  FollowUpResponse,
  InterviewQuestionResponse,
  RubricScoreResponse,
  SummaryScoreResponse,
} from '#presentation/dto/report/report-score-response.dto.js';

export interface ReportSummaryResponse {
  sessionId: string;
  displayId: string;
  status: ReportStatus;
  jobTitle: string;
  taskTitle: string;
  resultScores: SummaryScoreResponse[];
  processScores: SummaryScoreResponse[];
}

export interface TimelineEventResponse {
  eventId: string;
  t: number;
  stage: ReportStage;
  kind: ReportTimelineKind;
  title: string;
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

export interface CandidateReportResponse {
  sessionId: string;
  displayId: string;
  candidateId: string;
  status: ReportStatus;
  job: ReportJob;
  task: ReportTask;
  submissions: SubmissionResponse[];
  resultScores: RubricScoreResponse[];
  processScores: RubricScoreResponse[];
  aiScoring: AiScoringResponse | null;
  confirmedScores: ConfirmedScoreResponse[] | null;
  followUps: FollowUpResponse[];
  interviewQuestions: InterviewQuestionResponse[];
  timeline: TimelineEventResponse[];
}

function toTimelineEventResponse(event: ReportTimelineEvent): TimelineEventResponse {
  const { eventId, t, stage, kind, title, detail } = event;
  return detail === null ? { eventId, t, stage, kind, title } : { eventId, t, stage, kind, title, detail };
}

function toSubmissionResponse(submission: ReportSubmissionEntry): SubmissionResponse {
  const { eventId, t, stage, isFinal, publicPassed, publicTotal, hiddenPassed, hiddenTotal } = submission;
  return { eventId, t, stage, isFinal, publicPassed, publicTotal, hiddenPassed, hiddenTotal };
}

export function toReportSummaryResponse(view: ReportSummaryView): ReportSummaryResponse {
  return {
    sessionId: view.session.sessionId,
    displayId: view.displayId,
    status: view.status,
    jobTitle: view.examInfo.job.title,
    taskTitle: view.examInfo.task.title,
    resultScores: [],
    processScores: [],
  };
}

export function toCandidateReportResponse(view: CandidateReportView): CandidateReportResponse {
  return {
    sessionId: view.session.sessionId,
    displayId: view.displayId,
    candidateId: view.session.candidateId,
    status: view.status,
    job: view.examInfo.job,
    task: view.examInfo.task,
    submissions: view.timeline.submissions.map(toSubmissionResponse),
    resultScores: [],
    processScores: [],
    aiScoring: null,
    confirmedScores: null,
    followUps: [],
    interviewQuestions: [],
    timeline: view.timeline.events.map(toTimelineEventResponse),
  };
}
