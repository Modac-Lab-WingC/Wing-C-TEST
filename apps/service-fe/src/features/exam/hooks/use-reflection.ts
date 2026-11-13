import { useCallback, useEffect, useState } from 'react';

import { completeReflection, getReflection } from '@/features/exam/api/reflection-api';
import type { ReflectionView } from '@/features/exam/types/reflection';
import { toErrorMessage } from '@/features/exam/utils/error-message';

const POLL_INTERVAL_MS = 3000;

function nextTick(previous: number): number {
  return previous + 1;
}

export interface ReflectionState {
  view: ReflectionView | null;
  error: string | null;
  completing: boolean;
  retry: () => void;
  complete: (beforeComplete: () => Promise<boolean>) => Promise<boolean>;
}

export function useReflection(sessionId: string): ReflectionState {
  const [view, setView] = useState<ReflectionView | null>(null);
  const [error, setError] = useState<string | null>(null);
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

  const complete = useCallback(
    async (beforeComplete: () => Promise<boolean>): Promise<boolean> => {
      setCompleting(true);
      try {
        if (!(await beforeComplete())) {
          setError('저장하지 못한 답변이 있습니다. 잠시 후 다시 제출해 주세요.');
          return false;
        }
        setView(await completeReflection(sessionId));
        setError(null);
        return true;
      } catch (reason) {
        setError(toErrorMessage(reason));
        return false;
      } finally {
        setCompleting(false);
      }
    },
    [sessionId],
  );

  return { view, error, completing, retry, complete };
}
