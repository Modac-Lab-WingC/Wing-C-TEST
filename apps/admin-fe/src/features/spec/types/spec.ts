import type { components } from '@/shared/types/task-api.gen';

type Schemas = components['schemas'];

export type RunStatus = Schemas['RunView']['status'] | 'interrupted';
export type RunView = Omit<Schemas['RunView'], 'status'> & { status: RunStatus; failure?: string | null };
export type RunAccepted = Schemas['RunAccepted'];
export type NodeError = Schemas['NodeError'];
export type TaskSpec = Schemas['TaskSpec'];
export type TaskItem = Schemas['TaskItem'];
export type TaskKind = TaskItem['task_kind'];
export type TaskArtifact = Schemas['Artifact'];
export type ArtifactRole = TaskArtifact['role'];
export type TargetCompetency = Schemas['TargetCompetency'];
export type BehavioralAnchors = Schemas['BehavioralAnchors'];
export type DebugStage = Schemas['DebugStage'];
export type Fact = Schemas['Fact'];
export type TaskClarification = Schemas['TaskClarification'];
export type HiddenAcceptance = Schemas['HiddenAcceptance'];
export type SlotAssignment = Schemas['SlotAssignment'];
export type ComparisonBrief = Schemas['ComparisonBrief'];
export type PostingCheck = Schemas['PostingCheckBrief'];
export type ApprovalDecision = Schemas['ApprovalDecision'];
export type DecisionStatus = ApprovalDecision['status'];
export type ReviseTarget = NonNullable<ApprovalDecision['revise_target']>;
export type PostingHit = Schemas['PostingHit'];
export type PostingCompetency = Schemas['PostingCompetency'];
export type PostingSection = Schemas['PostingLineIn']['section'];

export interface PostingLine {
  line_id: string;
  section: PostingSection;
  text: string;
}

export type PostingProfile = Schemas['PostingProfileView'] & { lines?: PostingLine[] };
export type CareerLevelOut = Schemas['CareerLevelOut'];
export type SuggestResponse = Schemas['SuggestResponse'] & {
  existing_posting_ids?: string[];
  similar_posting_ids?: string[];
};
export type ConfirmRequest = Schemas['ConfirmRequest'] & { allow_duplicate?: boolean };
export type ConfirmResponse = Schemas['ConfirmResponse'];

export interface RunPage {
  view: RunView;
  spec: TaskSpec | null;
  posting: PostingProfile | null;
  loadedAt: number;
}

export type RunListItem = Omit<Schemas['RunListItem'], 'status'> & { status: RunStatus };

export interface RecentRunRow {
  run: RunListItem;
  postingLabel: string;
}

export interface RecentRuns {
  rows: RecentRunRow[];
}

export interface PostingTask {
  common_id: string;
  posting_id: string;
  title: string | null;
  task_kind: TaskKind;
  source_incident: string | null;
  interview: boolean;
  revision: number;
  approved_by: string | null;
  approved_at: string | null;
}
