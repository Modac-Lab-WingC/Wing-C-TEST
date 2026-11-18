import type { NewScoreConfirmation, ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';

export const SCORE_CONFIRMATION_REPOSITORY = Symbol('ScoreConfirmationRepository');

export interface ScoreConfirmationRepository {
  append(confirmation: NewScoreConfirmation): Promise<ScoreConfirmationRecord>;
  latestBySession(sessionIds: readonly string[]): Promise<ReadonlyMap<string, ScoreConfirmationRecord>>;
}
