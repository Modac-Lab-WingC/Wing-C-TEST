import { useState } from 'react';

import { startPreview } from '@/features/exam/api/exam-api';
import type { PreviewServer } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';
import { resolvePreviewBaseUrl } from '@/features/exam/utils/preview-url';

export interface PreviewState {
  server: PreviewServer | null;
  path: string;
  starting: boolean;
  error: string | null;
  reloadKey: number;
  start: () => Promise<void>;
  attachApi: () => void;
  setPath: (path: string) => void;
  reload: () => void;
}

export function usePreview(sessionId: string, beforeStart: () => Promise<void>): PreviewState {
  const [server, setServer] = useState<PreviewServer | null>(null);
  const [path, setPath] = useState('/');
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      await beforeStart();
      const started = await startPreview(sessionId);
      setServer({ ...started, baseUrl: started.api ? '' : resolvePreviewBaseUrl(started.baseUrl) });
      setPath((current) => (current === '/' ? started.defaultPath : current));
      setReloadKey((prev) => prev + 1);
    } catch (reason) {
      setError(toErrorMessage(reason));
    } finally {
      setStarting(false);
    }
  };

  const attachApi = () => {
    setError(null);
    setServer({ baseUrl: '', defaultPath: '/', expiresAt: '', api: true });
  };

  const reload = () => {
    setReloadKey((prev) => prev + 1);
  };

  return { server, path, starting, error, reloadKey, start, attachApi, setPath, reload };
}
