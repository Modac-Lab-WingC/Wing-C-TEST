import { ExamNotFoundError } from '#domain/entity/exam/exam-not-found.error.js';
import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import { ExamSessionNotFoundError } from '#domain/entity/exam/exam-session-not-found.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import type { ExamPackageRepository } from '#domain/repository/exam/exam-package.repository.js';
import type { ExamSessionRepository } from '#domain/repository/exam/exam-session.repository.js';

export interface SessionContext {
  readonly session: ExamSession;
  readonly exam: ExamPackage;
}

export async function requireExam(packages: ExamPackageRepository, examId: string): Promise<ExamPackage> {
  const exam = await packages.findById(examId);
  if (exam === null) {
    throw new ExamNotFoundError(examId);
  }
  return exam;
}

export async function requireSessionContext(
  sessions: ExamSessionRepository,
  packages: ExamPackageRepository,
  sessionId: string,
): Promise<SessionContext> {
  const session = await sessions.findById(sessionId);
  if (session === null) {
    throw new ExamSessionNotFoundError(sessionId);
  }
  return { session, exam: await requireExam(packages, session.examId) };
}

export function nowIso(): string {
  return new Date().toISOString();
}
