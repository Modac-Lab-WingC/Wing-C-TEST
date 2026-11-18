import type { AiScore } from '#domain/model/scoring/scoring-result.js';

export interface ConfirmedCriterionScore {
  readonly criterionId: string;
  readonly score: AiScore | null;
  readonly aiScore: AiScore | null;
  readonly editReason: string;
}

export interface NewScoreConfirmation {
  readonly sessionId: string;
  readonly scoringVersion: number;
  readonly scores: readonly ConfirmedCriterionScore[];
  readonly confirmedAt: Date;
}

export interface ScoreConfirmationRecord extends NewScoreConfirmation {
  readonly version: number;
}
