import { useCallback, useEffect, useRef, useState } from 'react';

import { saveReflectionAnswer } from '@/features/exam/api/reflection-api';
import type { AnswerSaveState, ReflectionQuestion } from '@/features/exam/types/reflection';

const AUTOSAVE_DELAY_MS = 1000;

export interface ReflectionAnswers {
  valueOf: (question: ReflectionQuestion) => string;
  stateOf: (position: number) => AnswerSaveState;
  change: (position: number, text: string) => void;
  flush: () => Promise<boolean>;
}

export function useReflectionAnswers(sessionId: string): ReflectionAnswers {
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [states, setStates] = useState<Record<number, AnswerSaveState>>({});
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const pending = useRef(new Map<number, string>());

  const save = useCallback(
    async (position: number, text: string): Promise<boolean> => {
      setStates((previous) => ({ ...previous, [position]: 'saving' }));
      try {
        await saveReflectionAnswer(sessionId, position, text);
        setStates((previous) => ({ ...previous, [position]: pending.current.has(position) ? 'pending' : 'saved' }));
        return true;
      } catch {
        setStates((previous) => ({ ...previous, [position]: 'error' }));
        return false;
      }
    },
    [sessionId],
  );

  const change = useCallback(
    (position: number, text: string) => {
      setDrafts((previous) => ({ ...previous, [position]: text }));
      setStates((previous) => ({ ...previous, [position]: 'pending' }));
      pending.current.set(position, text);
      clearTimeout(timers.current.get(position));
      timers.current.set(
        position,
        setTimeout(() => {
          timers.current.delete(position);
          pending.current.delete(position);
          void save(position, text);
        }, AUTOSAVE_DELAY_MS),
      );
    },
    [save],
  );

  const flush = useCallback(async (): Promise<boolean> => {
    const entries = [...pending.current];
    pending.current.clear();
    timers.current.forEach((timer) => {
      clearTimeout(timer);
    });
    timers.current.clear();
    const results = await Promise.all(entries.map(([position, text]) => save(position, text)));
    return results.every(Boolean);
  }, [save]);

  useEffect(() => {
    const pendingAnswers = pending.current;
    const pendingTimers = timers.current;
    return () => {
      pendingTimers.forEach((timer) => {
        clearTimeout(timer);
      });
      pendingAnswers.forEach((text, position) => {
        void saveReflectionAnswer(sessionId, position, text).catch(() => undefined);
      });
    };
  }, [sessionId]);

  const valueOf = (question: ReflectionQuestion): string => drafts[question.position] ?? question.answer ?? '';
  const stateOf = (position: number): AnswerSaveState => states[position] ?? 'idle';

  return { valueOf, stateOf, change, flush };
}
