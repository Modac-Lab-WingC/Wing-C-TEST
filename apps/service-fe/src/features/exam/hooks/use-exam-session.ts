import { useCallback, useEffect, useState } from 'react';

import { getExamSession } from '@/features/exam/api/exam-api';
import type { ExamSession } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

const GRADING_POLL_INTERVAL_MS = 3000;

function nextVersion(previous: number): number {
  return previous + 1;
}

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
    let timer: ReturnType<typeof setTimeout> | undefined;
    getExamSession(sessionId, controller.signal).then(
      (data) => {
        setSession(data);
        setError(null);
        if (data.stageOneGrading) {
          timer = setTimeout(() => {
            setVersion(nextVersion);
          }, GRADING_POLL_INTERVAL_MS);
        }
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(toErrorMessage(reason));
        }
      },
    );
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [sessionId, version]);

  const reload = useCallback(() => {
    setVersion(nextVersion);
  }, []);

  return { session, error, reload };
}
