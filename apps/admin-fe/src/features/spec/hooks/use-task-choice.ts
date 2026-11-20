import { useState } from 'react';

import { getPostingTasks } from '@/features/spec/api/postings';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

interface ChosenTask {
  postingId: string | null;
  commonId: string | null;
}

const CHOICE_MIN = 2;

export function useTaskChoice(postingId: string | null) {
  const tasks = useAsyncResource(postingId, (signal) =>
    postingId === null ? Promise.resolve([]) : getPostingTasks(postingId, signal),
  );
  const [chosen, setChosen] = useState<ChosenTask>({ postingId: null, commonId: null });
  const [requiredFor, setRequiredFor] = useState<string | null>(null);
  const list = tasks.data ?? [];
  const commonId = chosen.postingId === postingId ? chosen.commonId : null;
  const needed = postingId !== null && (list.length >= CHOICE_MIN || requiredFor === postingId);

  return {
    tasks: list,
    loading: tasks.loading,
    error: tasks.error,
    commonId,
    needed,
    choose: (next: string) => {
      setChosen({ postingId, commonId: next });
    },
    requireChoice: () => {
      setRequiredFor(postingId);
    },
  };
}

export type TaskChoice = ReturnType<typeof useTaskChoice>;
