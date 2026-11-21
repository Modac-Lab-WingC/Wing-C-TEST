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
  const generation = useRef(0);

  useEffect(() => {
    draftRevision.current = Math.max(draftRevision.current, interview.draft_revision);
  }, [interview.draft_revision]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      generation.current += 1;
    },
    [],
  );

  const persist = (next: T, retryOnFailure: boolean) => {
    const started = generation.current;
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
            if (retryOnFailure && started === generation.current && timer.current === undefined) {
              persist(next, false);
            }
          },
          () => undefined,
        ),
      );
  };

  const cancelSave = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    generation.current += 1;
  };

  const change = <K extends keyof T>(key: K, value: T[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      persist(next, true);
    }, SAVE_DELAY_MS);
  };

  const reset = (next: T) => {
    cancelSave();
    setValues(next);
  };

  return { values, change, reset, cancelSave };
}
