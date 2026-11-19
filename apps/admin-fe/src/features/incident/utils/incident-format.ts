import { INCIDENT_ERROR_HINT, INCIDENT_STATUS_LABEL } from '@/features/incident/constants/incident-fields';
import type { IncidentStatus } from '@/features/incident/types/incident';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import { messageOf } from '@/shared/utils/error-message';

const KST_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Seoul' });

export function formatKst(iso: string | null | undefined): string {
  return iso ? KST_FORMAT.format(new Date(iso)) : '–';
}

export function incidentStatusLabel(status: IncidentStatus): string {
  return INCIDENT_STATUS_LABEL[status];
}

export function incidentErrorText(reason: unknown, fallback: string): string {
  const text = messageOf(reason, fallback);
  const code = taskApiErrorCode(reason);
  const hint = code === null ? undefined : INCIDENT_ERROR_HINT[code];
  return hint === undefined ? text : `${text} ${hint}`;
}

export function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}
