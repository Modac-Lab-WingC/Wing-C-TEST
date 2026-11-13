import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

export const EXAM_PREVIEW_RUNNER = Symbol('ExamPreviewRunner');

export interface PreviewServer {
  readonly baseUrl: string;
  readonly expiresAt: string;
}

export interface ExamPreviewRunner {
  start(exam: ExamPackage, files: readonly WorkspaceFile[], sessionId: string): Promise<PreviewServer>;
  isRunning(sessionId: string): boolean;
  sync(sessionId: string, files: readonly WorkspaceFile[]): Promise<void>;
  stop(sessionId: string): Promise<void>;
}
