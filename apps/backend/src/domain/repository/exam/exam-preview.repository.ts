import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

export const EXAM_PREVIEW_RUNNER = Symbol('ExamPreviewRunner');

export interface PreviewServer {
  readonly baseUrl: string;
  readonly expiresAt: string;
  readonly api: boolean;
}

export interface PreviewRequest {
  readonly method: string;
  readonly path: string;
  readonly body: string | null;
  readonly contentType: string | null;
}

export interface PreviewResponse {
  readonly status: number;
  readonly contentType: string | null;
  readonly body: string;
  readonly durationMs: number;
}

export interface ExamPreviewRunner {
  start(exam: ExamPackage, files: readonly WorkspaceFile[], sessionId: string): Promise<PreviewServer>;
  isRunning(sessionId: string): boolean;
  sync(sessionId: string, files: readonly WorkspaceFile[]): Promise<void>;
  stop(sessionId: string): Promise<void>;
  request(sessionId: string, request: PreviewRequest): Promise<PreviewResponse>;
}
