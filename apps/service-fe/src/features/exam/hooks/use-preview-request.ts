import { useState } from 'react';

import { sendPreviewRequest } from '@/features/exam/api/exam-api';
import type { PreviewMethod, PreviewResponse } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export interface PreviewRequestState {
  method: PreviewMethod;
  path: string;
  body: string;
  response: PreviewResponse | null;
  sending: boolean;
  error: string | null;
  setMethod: (method: PreviewMethod) => void;
  setPath: (path: string) => void;
  setBody: (body: string) => void;
  send: () => Promise<void>;
}

export function usePreviewRequest(sessionId: string, initial: { method: PreviewMethod; path: string }) {
  const [method, setMethod] = useState<PreviewMethod>(initial.method);
  const [path, setPath] = useState(initial.path);
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<PreviewResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      const trimmed = path.trim();
      const target = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
      setResponse(
        await sendPreviewRequest(sessionId, {
          method,
          path: target,
          body: method === 'GET' || body === '' ? null : body,
        }),
      );
    } catch (reason) {
      setError(toErrorMessage(reason));
    } finally {
      setSending(false);
    }
  };

  const state: PreviewRequestState = {
    method,
    path,
    body,
    response,
    sending,
    error,
    setMethod,
    setPath,
    setBody,
    send,
  };
  return state;
}
