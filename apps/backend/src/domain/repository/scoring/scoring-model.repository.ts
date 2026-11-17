export const SCORING_MODEL_READER = Symbol('ScoringModelReader');

export interface ScoringModelReader {
  modelName(): string;
}
