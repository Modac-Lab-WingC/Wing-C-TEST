import { useEffect, useRef, useState } from 'react';

import { getInterview, saveDrafts } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { DraftValue } from '@/features/interview/types/interview';

const SAVE_DELAY_MS = 1500;

export function useStepDraft<T extends Record<string, DraftValue>>(
  controller: InterviewController,
  step: number,
  initial: T,
) {
  const { interview } = controller;
  const saved = interview.ui_drafts[String(step)]?.values ?? {};
  const [values, setValues] = useState<T>(() => ({ ...initial, ...saved }));
  const draftRevision = useRef(interview.draft_revision);
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const persist = (next: T) => {
    saveDrafts(interview.interview_id, {
      draft_revision: draftRevision.current,
      steps: { [String(step)]: { values: next, applied: {} } },
    })
      .then((result) => {
        draftRevision.current = result.draft_revision;
      })
      .catch(() =>
        getInterview(interview.interview_id).then(
          (latest) => {
            draftRevision.current = latest.draft_revision;
          },
          () => undefined,
        ),
      );
  };

  const change = <K extends keyof T>(key: K, value: T[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      persist(next);
    }, SAVE_DELAY_MS);
  };

  const reset = (next: T) => {
    window.clearTimeout(timer.current);
    setValues(next);
  };

  return { values, change, reset };
}
