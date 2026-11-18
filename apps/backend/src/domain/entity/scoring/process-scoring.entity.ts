import type { ScoringLevel } from '#domain/model/scoring/scoring-input.js';
import type { ScoringResult } from '#domain/model/scoring/scoring-result.js';

export type ProcessScoringStatus = 'scored' | 'failed';

export interface NewProcessScoring {
  readonly sessionId: string;
  readonly status: ProcessScoringStatus;
  readonly level: ScoringLevel;
  readonly model: string;
  readonly promptVersion: string;
  readonly rubricVersion: string;
  readonly result: ScoringResult | null;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
  readonly rawResponse: string | null;
  readonly requestedAt: Date;
  readonly durationMs: number | null;
}

export interface ProcessScoringRecord extends NewProcessScoring {
  readonly version: number;
  readonly createdAt: Date;
}
