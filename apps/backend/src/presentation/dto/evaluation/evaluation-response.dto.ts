import type { CaseCatalog } from '#domain/entity/evaluation/case-catalog.entity.js';
import type { EvaluationBundleView, EvaluationSummaryView } from '#application/service/evaluation/evaluation-views.js';
import type {
  EvaluationExam,
  EvaluationLogs,
  EvaluationScore,
  EvaluationSession,
  EvaluationStage,
} from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';
import type { ReflectionStatus } from '#domain/model/evaluation/reflection-status.js';
import {
  type EvaluationSubmissionResponse,
  toEvaluationSubmissionResponse,
} from '#presentation/dto/evaluation/evaluation-submission-response.dto.js';

export const EVALUATION_SCHEMA_VERSION = 1;

export interface FinalScoreResponse {
  finalSubmittedAt: string | null;
  publicPassed: number | null;
  publicTotal: number | null;
  hiddenPassed: number | null;
  hiddenTotal: number | null;
}

export interface EvaluationSummaryResponse extends FinalScoreResponse {
  sessionId: string;
  examId: string;
  examTitle: string;
  candidateId: string;
  startedAt: string;
  finishedAt: string | null;
  reflectionStatus: ReflectionStatus;
}

export interface EvaluationSessionResponse {
  sessionId: string;
  examId: string;
  candidateId: string;
  stage: EvaluationStage;
  startedAt: string;
  stageTwoStartedAt: string | null;
  finishedAt: string | null;
}

export interface AssistantTurnResponse {
  channel: string;
  stage: EvaluationStage;
  blocked: boolean;
  createdAt: string;
  payload: unknown;
}

export interface ProblemQuestionResponse {
  questionId: string;
  question: string;
  answer: string;
  topicId: string | null;
  askedAt: string;
  revealedUnitIds: string[];
  matcher: Readonly<Record<string, unknown>> | null;
}

export interface RevealedUnitResponse {
  unitId: string;
  section: string | null;
  questionId: string | null;
  revealedAt: string;
}

export interface MaterialRequestResponse {
  stage: EvaluationStage;
  materialId: string;
  title: string | null;
  requestedAt: string;
}

export interface EvaluationLogsResponse {
  assistantTurns: AssistantTurnResponse[];
  problemQuestions: ProblemQuestionResponse[];
  revealedUnits: RevealedUnitResponse[];
  materialRequests: MaterialRequestResponse[];
}

export interface EvaluationReflectionQuestionResponse {
  position: number;
  kind: string;
  question: string;
  answer: string | null;
  generatedBy: string | null;
  createdAt: string;
  answeredAt: string | null;
}

export interface EvaluationBundleResponse {
  schemaVersion: number;
  session: EvaluationSessionResponse;
  exam: EvaluationExam;
  logs: EvaluationLogsResponse;
  caseCatalog: CaseCatalog;
  submissions: EvaluationSubmissionResponse[];
  reflection: { status: ReflectionStatus; questions: EvaluationReflectionQuestionResponse[] };
}

function isoOrNull(value: Date | null): string | null {
  return value === null ? null : value.toISOString();
}

function toFinalScoreResponse(final: EvaluationScore | null): FinalScoreResponse {
  if (final === null) {
    return { finalSubmittedAt: null, publicPassed: null, publicTotal: null, hiddenPassed: null, hiddenTotal: null };
  }
  const { publicPassed, publicTotal, hiddenPassed, hiddenTotal } = final;
  return { finalSubmittedAt: final.submittedAt.toISOString(), publicPassed, publicTotal, hiddenPassed, hiddenTotal };
}

export function toEvaluationSummaryResponse(view: EvaluationSummaryView): EvaluationSummaryResponse {
  return {
    sessionId: view.session.sessionId,
    examId: view.session.examId,
    examTitle: view.exam.title,
    candidateId: view.session.candidateId,
    startedAt: view.session.startedAt.toISOString(),
    finishedAt: isoOrNull(view.session.finishedAt),
    ...toFinalScoreResponse(view.finalSubmission),
    reflectionStatus: view.reflectionStatus,
  };
}

function toSessionResponse(session: EvaluationSession): EvaluationSessionResponse {
  return {
    sessionId: session.sessionId,
    examId: session.examId,
    candidateId: session.candidateId,
    stage: session.stage,
    startedAt: session.startedAt.toISOString(),
    stageTwoStartedAt: isoOrNull(session.stageTwoStartedAt),
    finishedAt: isoOrNull(session.finishedAt),
  };
}

function toLogsResponse(logs: EvaluationLogs): EvaluationLogsResponse {
  return {
    assistantTurns: logs.assistantTurns.map((turn) => ({
      channel: turn.channel,
      stage: turn.stage,
      blocked: turn.blocked,
      createdAt: turn.createdAt.toISOString(),
      payload: turn.payload,
    })),
    problemQuestions: logs.problemQuestions.map((question) => ({
      ...question,
      askedAt: question.askedAt.toISOString(),
      revealedUnitIds: [...question.revealedUnitIds],
    })),
    revealedUnits: logs.revealedUnits.map((unit) => ({ ...unit, revealedAt: unit.revealedAt.toISOString() })),
    materialRequests: logs.materialRequests.map((request) => ({
      ...request,
      requestedAt: request.requestedAt.toISOString(),
    })),
  };
}

function toReflectionQuestionResponse(question: ReflectionQuestionRecord): EvaluationReflectionQuestionResponse {
  return {
    position: question.position,
    kind: question.kind,
    question: question.question,
    answer: question.answer,
    generatedBy: question.generatedBy,
    createdAt: question.createdAt.toISOString(),
    answeredAt: isoOrNull(question.answeredAt),
  };
}

export function toEvaluationBundleResponse(view: EvaluationBundleView): EvaluationBundleResponse {
  return {
    schemaVersion: EVALUATION_SCHEMA_VERSION,
    session: toSessionResponse(view.session),
    exam: view.exam,
    logs: toLogsResponse(view.logs),
    caseCatalog: view.caseCatalog,
    submissions: view.submissions.map(toEvaluationSubmissionResponse),
    reflection: {
      status: view.reflection.status,
      questions: view.reflection.questions.map(toReflectionQuestionResponse),
    },
  };
}
