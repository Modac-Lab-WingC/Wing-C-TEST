import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';

export type AssistantChannel = 'coding' | 'problem';

export interface AssistantTurnRecord {
  readonly sessionId: string;
  readonly examId: string;
  readonly stage: ExamStage;
  readonly channel: AssistantChannel;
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

export const SUBMISSION_GRADING_SETUP = 'grading';
export const SUBMISSION_GRADE_FAILED_SETUP = 'grade_failed';

export interface PendingSubmissionRecord {
  readonly sessionId: string;
  readonly examId: string;
  readonly stage: ExamStage;
  readonly isFinal: boolean;
  readonly submittedAt: Date;
  readonly code: readonly SubmittedFile[];
}

export interface SubmissionGradeRecord {
  readonly setup: string;
  readonly publicPassed: number;
  readonly publicTotal: number;
  readonly hiddenPassed: number;
  readonly hiddenTotal: number;
  readonly publicChecks: unknown;
  readonly gradeResult: unknown;
}
