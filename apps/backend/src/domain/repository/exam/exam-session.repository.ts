import type {
  ExamSession,
  MaterialRequestRecord,
  ProblemRevealRecord,
  QuestionRecord,
} from '#domain/entity/exam/exam-session.entity.js';

export const EXAM_SESSION_REPOSITORY = Symbol('ExamSessionRepository');

export interface ExamSessionRepository {
  findById(id: string): Promise<ExamSession | null>;
  findLatest(examId: string, candidateId: string): Promise<ExamSession | null>;
  create(session: ExamSession): Promise<void>;
  saveProgress(session: ExamSession): Promise<void>;
  addMaterialRequest(sessionId: string, record: MaterialRequestRecord): Promise<void>;
  addQuestion(sessionId: string, record: QuestionRecord): Promise<string>;
  addProblemReveals(sessionId: string, records: readonly ProblemRevealRecord[]): Promise<void>;
}
