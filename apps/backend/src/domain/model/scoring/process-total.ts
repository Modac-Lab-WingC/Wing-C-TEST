import { PROCESS_RUBRIC } from '#domain/model/scoring/process-rubric.js';
import type { CriterionScore } from '#domain/model/scoring/scoring-result.js';

const MIN_SCORE = 1;
const SCORE_SPAN = 4;
const FULL_SCORE = 100;

export interface ProcessTotal {
  readonly score: number | null;
  readonly heldCount: number;
}

function weightOf(criterionId: string): number {
  return PROCESS_RUBRIC.find((criterion) => criterion.id === criterionId)?.weight ?? 0;
}

export function processTotal(scores: readonly CriterionScore[]): ProcessTotal {
  const scored = scores.filter((score) => score.aiScore !== null);
  const weightSum = scored.reduce((sum, score) => sum + weightOf(score.criterionId), 0);
  const earned = scored.reduce(
    (sum, score) => sum + (((score.aiScore ?? MIN_SCORE) - MIN_SCORE) / SCORE_SPAN) * weightOf(score.criterionId),
    0,
  );
  return {
    score: weightSum === 0 ? null : Math.round((earned / weightSum) * FULL_SCORE),
    heldCount: scores.length - scored.length,
  };
}

export function criterionLabel(criterionId: string): string {
  return PROCESS_RUBRIC.find((criterion) => criterion.id === criterionId)?.label ?? criterionId;
}
