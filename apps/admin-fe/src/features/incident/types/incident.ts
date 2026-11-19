export type IncidentStatus = 'pending' | 'shared' | 'rejected' | 'retired';

export type IncidentTextField =
  'symptom' | 'naive_fix' | 'root_cause' | 'why_naive_fails' | 'key_insight' | 'deep_structure';

export type IncidentListField =
  'surface' | 'tech' | 'hypotheses' | 'accepted_fixes' | 'avoid_terms' | 'hidden_terms' | 'source_literals';

export type IncidentContent = { readonly incident_id: string; readonly sub: string } & Readonly<
  Record<IncidentTextField, string>
> &
  Readonly<Partial<Record<IncidentListField, string[]>>>;

export interface IncidentSummary {
  readonly incident_id: string;
  readonly company_id: string;
  readonly sub: string;
  readonly title: string;
  readonly status: IncidentStatus;
  readonly source: string;
  readonly created_by: string;
  readonly created_at: string;
  readonly decided_by: string | null;
  readonly decided_at: string | null;
  readonly decision_comment: string | null;
  readonly retired_by: string | null;
  readonly retired_at: string | null;
  readonly retire_reason: string | null;
  readonly used_by: number;
}

export interface IncidentDetail extends IncidentSummary {
  readonly incident: IncidentContent;
}

export interface IncidentShareView {
  readonly incident_id: string;
  readonly status: IncidentStatus;
  readonly state: 'awaiting' | 'closed';
  readonly flags: string[];
  readonly error: string | null;
}

export type IncidentCreateRequest = {
  readonly company: string;
  readonly sub: string;
  readonly title: string;
  readonly submitted_by: string;
} & Readonly<Record<IncidentTextField, string>> &
  Readonly<Record<IncidentListField, string[]>>;

export interface IncidentShareDecision {
  readonly status: 'approved' | 'rejected';
  readonly reviewer: string;
  readonly at: string;
  readonly comment?: string;
}

export interface IncidentRetireRequest {
  readonly reviewer: string;
  readonly reason: string;
  readonly at: string;
}

export interface SubOption {
  readonly id: string;
  readonly label: string;
  readonly in_pilot: boolean;
}

export type IncidentList =
  { readonly kind: 'ok'; readonly items: IncidentSummary[] } | { readonly kind: 'unavailable' };
