import type {
  AssistantChannel,
  AssistantTurnRecord,
  PendingSubmissionRecord,
  SubmissionGradeRecord,
  SubmissionRecord,
} from '#domain/entity/exam/exam-record.entity.js';

export const EXAM_RECORD_REPOSITORY = Symbol('ExamRecordRepository');

export interface ExamRecordRepository {
  saveAssistantTurn(record: AssistantTurnRecord): Promise<void>;
  saveSubmission(record: SubmissionRecord): Promise<void>;
  openSubmission(record: PendingSubmissionRecord): Promise<string>;
  recordGrade(submissionId: string, grade: SubmissionGradeRecord): Promise<void>;
  markFinal(submissionId: string): Promise<void>;
  listAssistantTurns(sessionId: string, channel: AssistantChannel): Promise<AssistantTurnRecord[]>;
  listRecentUnblockedAssistantTurns(
    sessionId: string,
    channel: AssistantChannel,
    limit: number,
  ): Promise<AssistantTurnRecord[]>;
}
