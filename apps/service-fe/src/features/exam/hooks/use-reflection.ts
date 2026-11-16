import { useCallback, useEffect, useState } from 'react';

import { completeReflection, getReflection } from '@/features/exam/api/reflection-api';
import type { ReflectionView } from '@/features/exam/types/reflection';
import { toErrorMessage } from '@/features/exam/utils/error-message';

const POLL_INTERVAL_MS = 3000;
const UNSAVED_ANSWERS_MESSAGE = '저장하지 못한 답변이 있습니다. 잠시 후 다시 제출해 주세요.';

function nextTick(previous: number): number {
  return previous + 1;
}

export interface ReflectionState {
  view: ReflectionView | null;
  error: string | null;
  completeError: string | null;
  completing: boolean;
  retry: () => void;
  complete: (beforeComplete: () => Promise<boolean>) => Promise<boolean>;
  clearCompleteError: () => void;
}

export function useReflection(sessionId: string): ReflectionState {
  const [view, setView] = useState<ReflectionView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    getReflection(sessionId, controller.signal).then(
      (data) => {
        setView(data);
        setError(null);
        if (data.status === 'generating') {
          timer = setTimeout(() => {
            setTick(nextTick);
          }, POLL_INTERVAL_MS);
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
  }, [sessionId, tick]);

  const retry = useCallback(() => {
    setTick(nextTick);
  }, []);

  const clearCompleteError = useCallback(() => {
    setCompleteError(null);
  }, []);

  const complete = useCallback(
    async (beforeComplete: () => Promise<boolean>): Promise<boolean> => {
      setCompleting(true);
      setCompleteError(null);
      try {
        if (!(await beforeComplete())) {
          setCompleteError(UNSAVED_ANSWERS_MESSAGE);
          return false;
        }
        setView(await completeReflection(sessionId));
        return true;
      } catch (reason) {
        setCompleteError(toErrorMessage(reason));
        return false;
      } finally {
        setCompleting(false);
      }
    },
    [sessionId],
  );

  return { view, error, completeError, completing, retry, complete, clearCompleteError };
}
