import type {
  ExamSession,
  MaterialRequestRecord,
  ProblemRevealRecord,
  QuestionRecord,
} from '#domain/entity/exam/exam-session.entity.js';
import type { SessionAccessRecord } from '#domain/model/exam/session-access-rules.js';

export const EXAM_SESSION_REPOSITORY = Symbol('ExamSessionRepository');

export interface ExamSessionRepository {
  findById(id: string): Promise<ExamSession | null>;
  findAccess(sessionId: string): Promise<SessionAccessRecord | null>;
  listAccess(examId: string, candidateId: string): Promise<SessionAccessRecord[]>;
  create(session: ExamSession, accessTokenHash: string): Promise<void>;
  saveProgress(session: ExamSession): Promise<void>;
  addMaterialRequest(sessionId: string, record: MaterialRequestRecord): Promise<void>;
  addQuestion(sessionId: string, record: QuestionRecord): Promise<string>;
  addProblemReveals(sessionId: string, records: readonly ProblemRevealRecord[]): Promise<void>;
}
