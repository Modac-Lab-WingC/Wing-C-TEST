import { useCallback, useEffect, useState } from 'react';

import { getExamSession } from '@/features/exam/api/exam-api';
import type { ExamSession } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export interface ExamSessionState {
  session: ExamSession | null;
  error: string | null;
  reload: () => void;
}

export function useExamSession(sessionId: string): ExamSessionState {
  const [session, setSession] = useState<ExamSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getExamSession(sessionId, controller.signal).then(
      (data) => {
        setSession(data);
        setError(null);
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(toErrorMessage(reason));
        }
      },
    );
    return () => {
      controller.abort();
    };
  }, [sessionId, version]);

  const reload = useCallback(() => {
    setVersion((prev) => prev + 1);
  }, []);

  return { session, error, reload };
}
