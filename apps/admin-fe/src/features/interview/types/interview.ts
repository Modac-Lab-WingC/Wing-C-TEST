import type { components } from '@/shared/types/interview-api.gen';

type Schemas = components['schemas'];

export type InterviewState = Schemas['InterviewState'];
export type InterviewStage = InterviewState['stage'];
export type ChatMessage = Schemas['ChatMessage'];
export type PublicIncident = Schemas['PublicIncident'];
export type KnownIncidentCase = Schemas['KnownIncidentCase'];
export type AnswerValidation = Schemas['AnswerValidationRecord'];
export type InterviewSpec = Schemas['InterviewSpec'];
export type TaskItem = Schemas['TaskItem'];
export type TargetedQuestion = Schemas['TargetedQuestion'];
export type GeneralQuestion = Schemas['GeneralQuestion'];
export type TrapRequest = Schemas['TrapRequest'];
export type SuccessRequest = Schemas['SuccessRequest'];
export type RevisionRequest = Schemas['RevisionRequest'];
export type ApproveRequest = Schemas['InterviewApproveRequest'];
export type ApprovalRecord = Schemas['InterviewApprovalRecord'];

export type DraftValue = string | boolean | string[];

export interface StepDraft {
  values: Record<string, DraftValue>;
  applied?: Record<string, DraftValue>;
}

export type GenerationStatus = 'running' | 'failed' | 'interrupted';

export type GenerationNode = 'seed' | 'feature' | 'request' | 'slots' | 'finish';

export interface InterviewGeneration {
  status: GenerationStatus;
  thread_id: string;
  started_at: string;
  competency_ids: string[];
  reason: string | null;
}

export interface GenerationView {
  status: GenerationStatus | 'idle';
  current_node: GenerationNode | null;
  started_at: string | null;
  reason: string | null;
  revision: number;
}

export type Interview = InterviewState & {
  interview_id: string;
  revision: number;
  ui_drafts: Record<string, StepDraft>;
  draft_revision: number;
  generation?: InterviewGeneration | null;
  incident_checks?: string[];
};

export type IncidentSourcePreview = Pick<
  PublicIncident,
  | 'org'
  | 'url'
  | 'published'
  | 'source_lang'
  | 'symptom'
  | 'naive_fix'
  | 'root_cause'
  | 'why_naive_fails'
  | 'key_insight'
>;

export interface IncidentSourceItem {
  incident_id: string;
  title: string;
  tech: string[];
  usable: boolean;
  unusable_reason?: string;
  reask?: string | null;
  preview?: IncidentSourcePreview;
  from_interview?: boolean;
  used_by_postings?: number;
}

export interface IncidentSources {
  incident_source: InterviewState['incident_source'];
  sub: string;
  company_id: string | null;
  public: IncidentSourceItem[];
  company: IncidentSourceItem[];
}

export interface CompetencyOption {
  competency_id: string;
  label: string;
  primary: boolean;
  ncs_units?: unknown[];
}

export interface CompetencyOptions {
  ontology_version: string;
  template_id: string | null;
  competencies: CompetencyOption[];
  suggested_ids: string[];
}

export interface ApprovalCurrent {
  common_id: string;
  approved_by?: string | null;
  approved_at?: string | null;
}

export interface ApprovalView {
  state: 'awaiting' | 'closed';
  interview_id: string;
  revision: number;
  stage?: InterviewStage;
  posting_id?: string;
  common_id?: string;
  incident_id?: string;
  company_id?: string | null;
  review_flag_count?: number;
  current?: ApprovalCurrent | null;
  problems?: string[];
  error?: string | null;
  approval?: ApprovalRecord | null;
}

export interface AnswerDraft {
  question_id: string;
  answer: string;
}

export interface InterviewBuild {
  build_id: string;
  status: string;
  created: boolean;
}

export interface InterviewSummary {
  interview_id: string;
  company: string;
  company_id: string | null;
  posting_id: string;
  title: string;
  stage: InterviewStage;
  revision: number;
  created_at: string;
  updated_at: string;
  approval: { reviewer: string; at: string } | null;
  discarded_at: string | null;
  discard_reason: 'recruiter' | 'stale' | null;
}
