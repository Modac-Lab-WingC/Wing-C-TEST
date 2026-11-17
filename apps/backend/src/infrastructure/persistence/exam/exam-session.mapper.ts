import type {
  ExamSession,
  ExamStage,
  LastCheckRecord,
  MaterialRequestRecord,
  ProblemRevealRecord,
  QuestionRecord,
  StageSubmission,
} from '#domain/entity/exam/exam-session.entity.js';

import { asRecord } from '#domain/model/common/json-value.js';

import type { ExamFacilitatorQuestionOrmEntity } from './exam-facilitator-question.orm-entity.js';
import type { ExamMaterialRequestOrmEntity } from './exam-material-request.orm-entity.js';
import type { ExamProblemRevealOrmEntity } from './exam-problem-reveal.orm-entity.js';
import type { ExamSessionOrmEntity } from './exam-session.orm-entity.js';
import type { ExamSubmissionOrmEntity } from './exam-submission.orm-entity.js';

export interface ExamSessionRows {
  readonly session: ExamSessionOrmEntity;
  readonly materials: readonly ExamMaterialRequestOrmEntity[];
  readonly questions: readonly ExamFacilitatorQuestionOrmEntity[];
  readonly reveals: readonly ExamProblemRevealOrmEntity[];
  readonly submissions: readonly ExamSubmissionOrmEntity[];
}

export function toStage(value: string): ExamStage {
  return value === 'stage2' ? 'stage2' : 'stage1';
}

function toIso(value: Date | null): string | null {
  return value === null ? null : value.toISOString();
}

function toLastCheck(raw: unknown): LastCheckRecord | null {
  if (raw === null || typeof raw !== 'object') {
    return null;
  }
  const value = asRecord(raw);
  return {
    kind: value.kind === 'submit' ? 'submit' : 'test',
    finishedAt: typeof value.finishedAt === 'string' ? value.finishedAt : '',
    report: value.report,
  };
}

function toMaterialRequest(row: ExamMaterialRequestOrmEntity): MaterialRequestRecord {
  return { stage: toStage(row.stage), materialId: row.materialId, requestedAt: row.requestedAt.toISOString() };
}

function toQuestion(row: ExamFacilitatorQuestionOrmEntity): QuestionRecord {
  return { question: row.question, topicId: row.topicId, answer: row.answer, askedAt: row.askedAt.toISOString() };
}

function toReveal(row: ExamProblemRevealOrmEntity): ProblemRevealRecord {
  return { unitId: row.unitId, revealedAt: row.revealedAt.toISOString(), questionId: row.questionId };
}

function toSubmission(row: ExamSubmissionOrmEntity): StageSubmission {
  return { stage: toStage(row.stage), submittedAt: row.submittedAt.toISOString() };
}

export function toExamSession(rows: ExamSessionRows): ExamSession {
  const { session } = rows;
  return {
    id: session.id,
    examId: session.examId,
    candidateId: session.candidateId,
    stage: toStage(session.stage),
    startedAt: session.startedAt.toISOString(),
    stageTwoStartedAt: toIso(session.stageTwoStartedAt),
    materialRequests: rows.materials.map(toMaterialRequest),
    questions: rows.questions.map(toQuestion),
    revealedUnits: rows.reveals.map(toReveal),
    submissions: rows.submissions.map(toSubmission),
    lastCheck: toLastCheck(session.lastCheck),
    finishedAt: toIso(session.finishedAt),
  };
}

export function toProgressColumns(
  session: ExamSession,
): Pick<ExamSessionOrmEntity, 'stage' | 'stageTwoStartedAt' | 'lastCheck' | 'finishedAt'> {
  return {
    stage: session.stage,
    stageTwoStartedAt: session.stageTwoStartedAt === null ? null : new Date(session.stageTwoStartedAt),
    lastCheck: session.lastCheck === null ? null : { ...session.lastCheck },
    finishedAt: session.finishedAt === null ? null : new Date(session.finishedAt),
  };
}
