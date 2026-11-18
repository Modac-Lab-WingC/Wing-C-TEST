import type { ConfirmedCriterionScore } from '#domain/entity/report/score-confirmation.entity.js';
import { ScoreConfirmationError } from '#domain/entity/report/score-confirmation.error.js';
import type { AiScore, CriterionScore } from '#domain/model/scoring/scoring-result.js';

const MIN_SCORE = 1;
const MAX_SCORE = 5;
export const MAX_EDIT_REASON_LENGTH = 500;

export interface ScoreDraftInput {
  readonly criterionId: string;
  readonly score: number | null;
  readonly editReason: string;
}

function invalid(message: string): ScoreConfirmationError {
  return new ScoreConfirmationError('invalid_scores', message);
}

function toScore(value: number | null, criterionId: string): AiScore | null {
  if (value === null) {
    return null;
  }
  if (!Number.isInteger(value) || value < MIN_SCORE || value > MAX_SCORE) {
    throw invalid(`${criterionId}: 점수는 1~5 정수 또는 보류(null)여야 합니다.`);
  }
  return value as AiScore;
}

function confirmOne(ai: CriterionScore, draft: ScoreDraftInput | undefined): ConfirmedCriterionScore {
  if (draft === undefined) {
    throw invalid(`${ai.criterionId}: 확정 점수가 빠졌습니다.`);
  }
  const score = toScore(draft.score, ai.criterionId);
  const editReason = draft.editReason.trim();
  if (score !== ai.aiScore && editReason === '') {
    throw invalid(`${ai.criterionId}: AI 점수와 다르게 확정하려면 수정 사유가 필요합니다.`);
  }
  if (editReason.length > MAX_EDIT_REASON_LENGTH) {
    throw invalid(`${ai.criterionId}: 수정 사유는 ${String(MAX_EDIT_REASON_LENGTH)}자 이하여야 합니다.`);
  }
  return { criterionId: ai.criterionId, score, aiScore: ai.aiScore, editReason };
}

export function confirmScores(
  aiScores: readonly CriterionScore[],
  drafts: readonly ScoreDraftInput[],
): ConfirmedCriterionScore[] {
  const known = new Set<string>(aiScores.map((score) => score.criterionId));
  const ids = drafts.map((draft) => draft.criterionId);
  const unknown = ids.filter((id) => !known.has(id));
  if (unknown.length > 0) {
    throw invalid(`채점 대상이 아닌 역량이 있습니다: ${unknown.join(', ')}`);
  }
  if (new Set(ids).size !== ids.length) {
    throw invalid('같은 역량이 두 번 이상 들어 있습니다.');
  }
  return aiScores.map((ai) =>
    confirmOne(
      ai,
      drafts.find((draft) => draft.criterionId === ai.criterionId),
    ),
  );
}
