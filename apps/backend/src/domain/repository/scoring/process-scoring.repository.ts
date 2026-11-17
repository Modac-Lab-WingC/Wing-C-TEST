import type { NewProcessScoring, ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';

export const PROCESS_SCORING_REPOSITORY = Symbol('ProcessScoringRepository');

export interface ProcessScoringRepository {
  append(scoring: NewProcessScoring): Promise<ProcessScoringRecord>;
  latest(sessionId: string): Promise<ProcessScoringRecord | null>;
  latestBySession(sessionIds: readonly string[]): Promise<ReadonlyMap<string, ProcessScoringRecord>>;
}
