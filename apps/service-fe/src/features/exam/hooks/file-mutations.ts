import {
  copyWorkspacePath,
  createWorkspaceFile,
  deleteWorkspacePath,
  moveWorkspacePath,
  readWorkspaceFile,
  writeWorkspaceFile,
} from '@/features/exam/api/exam-api';
import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';
import { isFolder, isInside } from '@/features/exam/utils/file-paths';

export interface UndoEntry {
  label: string;
  undo: () => Promise<void>;
}

export interface FileMutations {
  create: (path: string) => Promise<UndoEntry>;
  move: (from: string, to: string) => Promise<UndoEntry>;
  copy: (from: string, to: string) => Promise<UndoEntry>;
  remove: (path: string) => Promise<UndoEntry>;
}

async function snapshot(sessionId: string, workspace: WorkspaceState, path: string) {
  const targets = workspace.files.filter((entry) => entry.editable && isInside(entry.path, path));
  return Promise.all(targets.map((entry) => readWorkspaceFile(sessionId, entry.path)));
}

export function fileMutations(sessionId: string, workspace: WorkspaceState): FileMutations {
  const deletePath = async (path: string) => {
    await deleteWorkspacePath(sessionId, path);
    workspace.forget(path);
  };

  return {
    create: async (path) => {
      await createWorkspaceFile(sessionId, path);
      workspace.forget(path);
      await workspace.open(path);
      return { label: `새 파일 ${path}`, undo: () => deletePath(path) };
    },
    move: async (from, to) => {
      const wasFile = !isFolder(workspace.files, from);
      await moveWorkspacePath(sessionId, from, to);
      workspace.forget(from);
      if (wasFile) {
        await workspace.open(to);
      }
      return {
        label: `이동 ${from} → ${to}`,
        undo: async () => {
          await moveWorkspacePath(sessionId, to, from);
          workspace.forget(to);
        },
      };
    },
    copy: async (from, to) => {
      await copyWorkspacePath(sessionId, from, to);
      return { label: `복사 ${to}`, undo: () => deletePath(to) };
    },
    remove: async (path) => {
      const saved = await snapshot(sessionId, workspace, path);
      await deletePath(path);
      return {
        label: `삭제 ${path}`,
        undo: async () => {
          await Promise.all(saved.map((file) => writeWorkspaceFile(sessionId, file.path, file.content)));
        },
      };
    },
  };
}
