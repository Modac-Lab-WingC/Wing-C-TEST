import type { ScoringLevel } from '#domain/model/scoring/scoring-input.js';

export const SCORING_LEVEL_READER = Symbol('ScoringLevelReader');

export interface ScoringLevelReader {
  levelOf(examId: string): Promise<ScoringLevel>;
}
