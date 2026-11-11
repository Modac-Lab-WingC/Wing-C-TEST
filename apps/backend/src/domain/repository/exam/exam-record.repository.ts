import type {
  AssistantTurnRecord,
  SessionIndexRecord,
  SubmissionRecord,
} from '#domain/entity/exam/exam-record.entity.js';

export const EXAM_RECORD_REPOSITORY = Symbol('ExamRecordRepository');

export interface ExamRecordRepository {
  saveSessionIndex(record: SessionIndexRecord): Promise<void>;
  findLatestSessionId(examId: string, candidateId: string): Promise<string | null>;
  markSessionFinished(sessionId: string, finishedAt: Date): Promise<void>;
  saveAssistantTurn(record: AssistantTurnRecord): Promise<void>;
  saveSubmission(record: SubmissionRecord): Promise<void>;
  listAssistantTurns(sessionId: string): Promise<AssistantTurnRecord[]>;
}
