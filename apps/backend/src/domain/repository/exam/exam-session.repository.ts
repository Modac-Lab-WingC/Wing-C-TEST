import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';

export const EXAM_SESSION_REPOSITORY = Symbol('ExamSessionRepository');

export interface ExamSessionRepository {
  findById(id: string): Promise<ExamSession | null>;
  save(session: ExamSession): Promise<void>;
  workspaceDir(id: string): string;
  outputDir(id: string, label: string): Promise<string>;
}
