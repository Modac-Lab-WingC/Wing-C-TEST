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

export interface AssistantLogRecord {
  readonly role: 'candidate' | 'assistant' | 'tool' | 'blocked';
  readonly text: string;
  readonly at: string;
}

export interface SubmissionRecord {
  readonly stage: ExamStage;
  readonly submittedAt: string;
  readonly setup: string;
  readonly resultPath: string;
}

export interface LastCheckRecord {
  readonly kind: 'test' | 'submit';
  readonly finishedAt: string;
  readonly report: unknown;
}

export interface ExamSession {
  readonly id: string;
  readonly examId: string;
  readonly candidateId?: string;
  readonly stage: ExamStage;
  readonly startedAt: string;
  readonly stageTwoStartedAt: string | null;
  readonly materialRequests: readonly MaterialRequestRecord[];
  readonly questions: readonly QuestionRecord[];
  readonly assistantLog: readonly AssistantLogRecord[];
  readonly submissions: readonly SubmissionRecord[];
  readonly lastCheck?: LastCheckRecord | null;
  readonly finishedAt?: string | null;
}
