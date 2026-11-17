import { useCallback, useEffect, useState } from 'react';

import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';
import { toSaveErrorMessage } from '@/features/exam/utils/error-message';

const AUTOSAVE_DELAY_MS = 1500;

function hasUnsaved(workspace: WorkspaceState): boolean {
  return Object.values(workspace.buffers).some((buffer) => buffer.editable && buffer.content !== buffer.saved);
}

export interface AutosaveState {
  error: string | null;
}

export function useAutosave(workspace: WorkspaceState, onSaved: () => void): AutosaveState {
  const dirty = hasUnsaved(workspace);
  const { buffers, saveAll } = workspace;
  const [error, setError] = useState<string | null>(null);

  const saveNow = useCallback(() => {
    saveAll().then(
      () => {
        setError(null);
        onSaved();
      },
      (reason: unknown) => {
        setError(toSaveErrorMessage(reason));
      },
    );
  }, [saveAll, onSaved]);

  useEffect(() => {
    if (!dirty) {
      return undefined;
    }
    const timer = setTimeout(saveNow, AUTOSAVE_DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [buffers, dirty, saveNow]);

  useEffect(() => {
    if (!dirty) {
      return undefined;
    }
    window.addEventListener('online', saveNow);
    return () => {
      window.removeEventListener('online', saveNow);
    };
  }, [dirty, saveNow]);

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

  return { error: dirty ? error : null };
}
