import { useEffect, useState } from 'react';

import type { ProblemView } from '@/features/exam/types/exam';

const HIGHLIGHT_MS = 4000;

export interface ProblemRevealState {
  freshIds: ReadonlySet<string>;
  hasUnseen: boolean;
}

function revealedIds(problem: ProblemView): string[] {
  return problem.discoverable.flatMap((section) => section.revealed.map((unit) => unit.id));
}

export function useProblemReveals(problem: ProblemView, visible: boolean): ProblemRevealState {
  const all = revealedIds(problem);
  const [acknowledged, setAcknowledged] = useState<ReadonlySet<string>>(() => new Set(all));
  const fresh = all.filter((id) => !acknowledged.has(id));
  const freshKey = fresh.join(',');

  useEffect(() => {
    if (!visible || freshKey === '') {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setAcknowledged((previous) => new Set([...previous, ...freshKey.split(',')]));
    }, HIGHLIGHT_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [visible, freshKey]);

  return { freshIds: new Set(fresh), hasUnseen: fresh.length > 0 && !visible };
}
