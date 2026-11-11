export const WORKSPACE_FILES = Symbol('WorkspaceFiles');

export interface WorkspaceFiles {
  list(workspaceDir: string): Promise<string[]>;
  read(workspaceDir: string, path: string): Promise<string | null>;
  write(workspaceDir: string, path: string, content: string): Promise<void>;
  exists(workspaceDir: string, path: string): Promise<boolean>;
  remove(workspaceDir: string, path: string): Promise<void>;
  move(workspaceDir: string, from: string, to: string): Promise<void>;
  copy(workspaceDir: string, from: string, to: string): Promise<void>;
}
