import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';

export const EXAM_PREVIEW_RUNNER = Symbol('ExamPreviewRunner');

export interface PreviewServer {
  readonly baseUrl: string;
  readonly expiresAt: string;
}

export interface ExamPreviewRunner {
  start(exam: ExamPackage, workspaceDir: string, sessionId: string): Promise<PreviewServer>;
  stop(sessionId: string): Promise<void>;
}
