import type { AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
import type { ProblemDocument } from '#domain/model/exam/problem-document.js';
import type { ReportTimelineEvent } from '#domain/model/report/report-timeline.js';

export type ScoringLevel = 'junior' | 'experienced';

export const DEFAULT_SCORING_LEVEL: ScoringLevel = 'junior';

export interface ScoringInput {
  readonly sessionId: string;
  readonly examId: string;
  readonly level: ScoringLevel;
  readonly timeline: readonly ReportTimelineEvent[];
  readonly requirements: ProblemDocument;
  readonly traps: readonly AssistantTrap[];
}

export function parseScoringLevel(value: string | undefined): ScoringLevel {
  return value?.trim() === 'experienced' ? 'experienced' : DEFAULT_SCORING_LEVEL;
}
