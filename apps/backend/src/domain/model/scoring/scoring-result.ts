import type { CriterionId } from '#domain/model/scoring/process-rubric.js';

export type AiScore = 1 | 2 | 3 | 4 | 5;

export interface CommunicationResult {
  readonly pass: boolean | null;
  readonly reason: string;
  readonly evidenceIds: readonly string[];
}

export interface CriterionScore {
  readonly criterionId: CriterionId;
  readonly aiScore: AiScore | null;
  readonly reason: string;
  readonly evidenceIds: readonly string[];
}

export interface InterviewQuestion {
  readonly question: string;
  readonly evidenceIds: readonly string[];
}

export interface EventSummary {
  readonly eventId: string;
  readonly summary: string;
}

export interface ScoringResult {
  readonly aiCommunication: CommunicationResult;
  readonly processScores: readonly CriterionScore[];
  readonly interviewQuestions: readonly InterviewQuestion[];
  readonly eventSummaries: readonly EventSummary[];
}

export interface ScoringValidation {
  readonly result: ScoringResult | null;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}
