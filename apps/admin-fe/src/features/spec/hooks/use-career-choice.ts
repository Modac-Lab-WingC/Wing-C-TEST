import { useState } from 'react';

import type { CareerLevel, CareerLevelInfo } from '@/shared/types/career-level';
import { careerLevelOf, isCareerLevelConfirmed } from '@/shared/utils/career-level';

interface ChosenLevel {
  postingId: string | null;
  level: CareerLevel | null;
}

function estimateOf(career: CareerLevelInfo | null): CareerLevel | null {
  return career !== null && career.career_level_source === 'posting_text' ? careerLevelOf(career) : null;
}

export function useCareerChoice(postingId: string | null, career: CareerLevelInfo | null) {
  const [chosen, setChosen] = useState<ChosenLevel>({ postingId: null, level: null });
  const [requiredFor, setRequiredFor] = useState<string | null>(null);
  const estimate = estimateOf(career);
  const level = chosen.postingId === postingId ? chosen.level : estimate;
  const unconfirmed = career !== null && !isCareerLevelConfirmed(career);
  const needed = postingId !== null && (unconfirmed || requiredFor === postingId);

  return {
    level,
    needed,
    estimated: estimate !== null && level === estimate && chosen.postingId !== postingId,
    choose: (next: CareerLevel) => {
      setChosen({ postingId, level: next });
    },
    requireChoice: () => {
      setRequiredFor(postingId);
    },
  };
}

export type CareerChoice = ReturnType<typeof useCareerChoice>;
