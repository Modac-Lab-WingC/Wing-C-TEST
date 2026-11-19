import type { PublicIncident } from '@/features/interview/types/interview';

export const INCIDENT_TEXT_FIELDS = [
  { key: 'title', label: '제목' },
  { key: 'symptom', label: '증상' },
  { key: 'root_cause', label: '원인' },
  { key: 'naive_fix', label: '처음 대응' },
  { key: 'why_naive_fails', label: '처음 대응이 실패한 이유' },
  { key: 'key_insight', label: '핵심 통찰' },
] as const satisfies ReadonlyArray<{ key: keyof PublicIncident; label: string }>;

export type IncidentTextKey = (typeof INCIDENT_TEXT_FIELDS)[number]['key'];

export const ACCEPTED_FIXES_KEY = 'accepted_fixes';
const CASE_PREFIX = 'case:';

export type IncidentValues = Record<string, string>;

export function caseKey(caseId: string): string {
  return `${CASE_PREFIX}${caseId}`;
}

export function incidentValues(incident: PublicIncident): IncidentValues {
  const values: IncidentValues = { [ACCEPTED_FIXES_KEY]: (incident.accepted_fixes ?? []).join('\n') };
  for (const field of INCIDENT_TEXT_FIELDS) {
    values[field.key] = incident[field.key];
  }
  for (const known of incident.known_incident_cases ?? []) {
    values[caseKey(known.case_id)] = known.answer_text;
  }
  return values;
}

function lines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

export function applyIncidentValues(incident: PublicIncident, values: IncidentValues): PublicIncident {
  const next: PublicIncident = { ...incident };
  for (const field of INCIDENT_TEXT_FIELDS) {
    next[field.key] = values[field.key] ?? incident[field.key];
  }
  next.accepted_fixes = lines(values[ACCEPTED_FIXES_KEY] ?? '');
  next.known_incident_cases = (incident.known_incident_cases ?? []).map((known) => ({
    ...known,
    answer_text: values[caseKey(known.case_id)] ?? known.answer_text,
  }));
  return next;
}

export function incidentEdited(incident: PublicIncident, values: IncidentValues): boolean {
  const original = applyIncidentValues(incident, incidentValues(incident));
  return JSON.stringify(applyIncidentValues(incident, values)) !== JSON.stringify(original);
}
