const MIN_SCORE = 1;
const SCORE_SPAN = 4;
const FULL_SCORE = 100;
const ONE_DECIMAL = 10;

export interface WeightedItem {
  score: number | null;
  weight: number;
}

export interface WeightedTotal {
  score: number | null;
  heldCount: number;
}

export function weightedPoints(score: number | null, weight: number): number | null {
  return score === null ? null : ((score - MIN_SCORE) / SCORE_SPAN) * weight;
}

export function weightedTotal(items: readonly WeightedItem[]): WeightedTotal {
  const scored = items.filter((item) => item.score !== null);
  const weightSum = scored.reduce((sum, item) => sum + item.weight, 0);
  const earned = scored.reduce((sum, item) => sum + (weightedPoints(item.score, item.weight) ?? 0), 0);
  return {
    score: weightSum === 0 ? null : Math.round((earned / weightSum) * FULL_SCORE),
    heldCount: items.length - scored.length,
  };
}

export function formatPoints(points: number | null, weight: number): string {
  if (points === null) {
    return '제외';
  }
  const rounded = Math.round(points * ONE_DECIMAL) / ONE_DECIMAL;
  return `${String(rounded)} / ${String(weight)}`;
}
