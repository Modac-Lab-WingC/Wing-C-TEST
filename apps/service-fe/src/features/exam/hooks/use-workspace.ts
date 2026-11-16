import { useCallback, useEffect, useState } from 'react';

import { listWorkspaceFiles, readWorkspaceFile } from '@/features/exam/api/exam-api';
import { useEditorTabs } from '@/features/exam/hooks/use-editor-tabs';
import { useFileBuffers, type Buffer } from '@/features/exam/hooks/use-file-buffers';
import type { FileEdit, WorkspaceFileEntry } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';
import { editableFolders, isInside } from '@/features/exam/utils/file-paths';

const PREFERRED_FOLDER = 'src/pages/';

function pickInitialFile(entries: WorkspaceFileEntry[]): WorkspaceFileEntry | undefined {
  return (
    entries.find((entry) => entry.editable && entry.path.startsWith(PREFERRED_FOLDER)) ??
    entries.find((entry) => entry.editable)
  );
}

export interface WorkspaceState {
  files: WorkspaceFileEntry[];
  editableFolders: string[];
  tabs: string[];
  activePath: string | null;
  buffers: Record<string, Buffer>;
  error: string | null;
  refreshFiles: () => Promise<WorkspaceFileEntry[]>;
  forget: (path: string) => void;
  open: (path: string) => Promise<void>;
  close: (path: string) => void;
  change: (path: string, content: string) => void;
  saveAll: () => Promise<void>;
  applyEdits: (edits: FileEdit[]) => void;
  isDirty: (path: string) => boolean;
}

export function useWorkspace(sessionId: string, editableRoots: readonly string[]): WorkspaceState {
  const [files, setFiles] = useState<WorkspaceFileEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileBuffers = useFileBuffers(sessionId);
  const { has, load, replaceWithSaved } = fileBuffers;
  const editorTabs = useEditorTabs();
  const { focus } = editorTabs;

  const open = useCallback(
    async (path: string) => {
      focus([path]);
      if (has(path)) {
        return;
      }
      try {
        const file = await readWorkspaceFile(sessionId, path);
        load(path, file.content, file.editable);
        setError(null);
      } catch (reason) {
        setError(toErrorMessage(reason));
      }
    },
    [sessionId, has, load, focus],
  );

  const refreshFiles = useCallback(async (): Promise<WorkspaceFileEntry[]> => {
    try {
      const entries = await listWorkspaceFiles(sessionId);
      setFiles(entries);
      setError(null);
      return entries;
    } catch (reason) {
      setError(toErrorMessage(reason));
      return [];
    }
  }, [sessionId]);

  useEffect(() => {
    listWorkspaceFiles(sessionId).then(
      (entries) => {
        setFiles(entries);
        const initial = pickInitialFile(entries);
        if (initial !== undefined) {
          void open(initial.path);
        }
      },
      (reason: unknown) => {
        setError(toErrorMessage(reason));
      },
    );
  }, [sessionId, open]);

  const applyEdits = useCallback(
    (edits: FileEdit[]) => {
      replaceWithSaved(edits);
      focus(edits.map((edit) => edit.path));
      void refreshFiles();
    },
    [replaceWithSaved, refreshFiles, focus],
  );

  const forget = (path: string) => {
    const matches = (item: string) => isInside(item, path);
    editorTabs.closeWhere(matches);
    fileBuffers.forget(matches);
  };

  return {
    refreshFiles,
    forget,
    files,
    editableFolders: editableFolders(editableRoots),
    tabs: editorTabs.tabs,
    activePath: editorTabs.activePath,
    buffers: fileBuffers.buffers,
    error,
    open,
    close: editorTabs.close,
    change: fileBuffers.change,
    saveAll: fileBuffers.saveAll,
    applyEdits,
    isDirty: fileBuffers.isDirty,
  };
}
