import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

export const WORKSPACE_FILES = Symbol('WorkspaceFiles');

export interface WorkspaceFiles {
  list(sessionId: string): Promise<string[]>;
  read(sessionId: string, path: string): Promise<string | null>;
  write(sessionId: string, path: string, content: string): Promise<void>;
  exists(sessionId: string, path: string): Promise<boolean>;
  remove(sessionId: string, path: string): Promise<void>;
  move(sessionId: string, from: string, to: string): Promise<void>;
  copy(sessionId: string, from: string, to: string): Promise<void>;
  snapshot(sessionId: string): Promise<WorkspaceFile[]>;
  replaceAll(sessionId: string, files: readonly WorkspaceFile[]): Promise<void>;
}
