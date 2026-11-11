import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';

export interface SessionIndexRecord {
  readonly sessionId: string;
  readonly examId: string;
  readonly candidateId: string;
  readonly startedAt: Date;
}

export interface AssistantTurnRecord {
  readonly sessionId: string;
  readonly examId: string;
  readonly stage: ExamStage;
  readonly blocked: boolean;
  readonly createdAt: Date;
  readonly payload: Record<string, unknown>;
}

export interface SubmittedFile {
  readonly path: string;
  readonly content: string;
}

export interface SubmissionRecord {
  readonly sessionId: string;
  readonly examId: string;
  readonly stage: ExamStage;
  readonly submittedAt: Date;
  readonly setup: string;
  readonly publicPassed: number;
  readonly publicTotal: number;
  readonly hiddenPassed: number;
  readonly hiddenTotal: number;
  readonly isFinal: boolean;
  readonly code: readonly SubmittedFile[];
  readonly publicChecks: unknown;
  readonly gradeResult: unknown;
}
