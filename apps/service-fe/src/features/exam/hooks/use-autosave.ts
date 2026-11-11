import { useEffect } from 'react';

import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';

const AUTOSAVE_DELAY_MS = 1500;

function hasUnsaved(workspace: WorkspaceState): boolean {
  return Object.values(workspace.buffers).some((buffer) => buffer.editable && buffer.content !== buffer.saved);
}

export function useAutosave(workspace: WorkspaceState): void {
  const dirty = hasUnsaved(workspace);
  const { buffers, saveAll } = workspace;

  useEffect(() => {
    if (!dirty) {
      return undefined;
    }
    const timer = setTimeout(() => {
      saveAll().catch(() => undefined);
    }, AUTOSAVE_DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [buffers, dirty, saveAll]);

  useEffect(() => {
    if (!dirty) {
      return undefined;
    }
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty]);
}
