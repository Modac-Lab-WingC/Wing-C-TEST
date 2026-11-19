import type { AssistantMode, AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
import type { ProblemDocument } from '#domain/model/exam/problem-document.js';
import type { ReportTimelineEvent } from '#domain/model/report/report-timeline.js';
import type { ChangedFile } from '#domain/model/scoring/changed-files.js';

export type ScoringLevel = 'junior' | 'experienced';

export const DEFAULT_SCORING_LEVEL: ScoringLevel = 'junior';

export interface ScoringMaterial {
  readonly id: string;
  readonly title: string;
}

export interface ScoringStageTwo {
  readonly skipped: boolean;
  readonly scenario: string;
  readonly deliverables: readonly string[];
  readonly maxMaterialRequests: number | null;
  readonly materials: readonly ScoringMaterial[];
}

export interface ScoringInput {
  readonly sessionId: string;
  readonly examId: string;
  readonly level: ScoringLevel;
  readonly timeline: readonly ReportTimelineEvent[];
  readonly requirements: ProblemDocument;
  readonly stageTwo: ScoringStageTwo;
  readonly traps: readonly AssistantTrap[];
  readonly assistantMode: AssistantMode;
  readonly changedFiles: readonly ChangedFile[];
}

const CAREER_SCORING_LEVEL: Readonly<Record<string, ScoringLevel>> = { 신입: 'junior', 경력: 'experienced' };

export function scoringLevelOfCareer(careerLevel: string | null): ScoringLevel | null {
  return careerLevel === null ? null : (CAREER_SCORING_LEVEL[careerLevel] ?? null);
}

export function parseScoringLevel(value: string | undefined): ScoringLevel {
  return value?.trim() === 'experienced' ? 'experienced' : DEFAULT_SCORING_LEVEL;
}
