export type ExamStage = 'stage1' | 'stage2';

export interface MaterialRequestRecord {
  readonly stage: ExamStage;
  readonly materialId: string;
  readonly requestedAt: string;
}

export interface QuestionRecord {
  readonly question: string;
  readonly topicId: string | null;
  readonly answer: string;
  readonly askedAt: string;
}

export interface ProblemRevealRecord {
  readonly unitId: string;
  readonly revealedAt: string;
  readonly questionId: string | null;
}

export interface AssistantLogRecord {
  readonly role: 'candidate' | 'assistant' | 'tool' | 'blocked';
  readonly text: string;
  readonly at: string;
}

export interface StageSubmission {
  readonly stage: ExamStage;
  readonly submittedAt: string;
}

export interface LastCheckRecord {
  readonly kind: 'test' | 'submit';
  readonly finishedAt: string;
  readonly report: unknown;
}

export interface ExamSession {
  readonly id: string;
  readonly examId: string;
  readonly candidateId: string;
  readonly stage: ExamStage;
  readonly startedAt: string;
  readonly stageTwoStartedAt: string | null;
  readonly materialRequests: readonly MaterialRequestRecord[];
  readonly questions: readonly QuestionRecord[];
  readonly revealedUnits: readonly ProblemRevealRecord[];
  readonly submissions: readonly StageSubmission[];
  readonly lastCheck: LastCheckRecord | null;
  readonly finishedAt: string | null;
}
