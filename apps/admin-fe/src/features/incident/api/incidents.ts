import type {
  IncidentCreateRequest,
  IncidentDetail,
  IncidentList,
  IncidentRetireRequest,
  IncidentShareDecision,
  IncidentShareView,
  IncidentStatus,
  IncidentSummary,
  SubOption,
} from '@/features/incident/types/incident';
import { isTaskApiNotFound, taskApiGet, taskApiPostJson } from '@/shared/api/task-api-client';

const LIST_LIMIT = 500;

function incidentPath(incidentId: string, resource = ''): string {
  return `/incidents/${encodeURIComponent(incidentId)}${resource}`;
}

export async function listIncidents(company: string, status?: IncidentStatus): Promise<IncidentList> {
  const params = new URLSearchParams({ company, limit: String(LIST_LIMIT) });
  if (status !== undefined) {
    params.set('status', status);
  }
  try {
    const items = await taskApiGet<IncidentSummary[]>(`/incidents?${params.toString()}`);
    return { kind: 'ok', items };
  } catch (error) {
    if (isTaskApiNotFound(error)) {
      return { kind: 'unavailable' };
    }
    throw error;
  }
}

export async function getIncident(incidentId: string): Promise<IncidentDetail | null> {
  try {
    return await taskApiGet<IncidentDetail>(incidentPath(incidentId));
  } catch (error) {
    if (isTaskApiNotFound(error)) {
      return null;
    }
    throw error;
  }
}

export function createIncident(request: IncidentCreateRequest): Promise<IncidentDetail> {
  return taskApiPostJson<IncidentDetail>('/incidents', request);
}

export function getIncidentShare(incidentId: string, signal?: AbortSignal): Promise<IncidentShareView> {
  return taskApiGet<IncidentShareView>(incidentPath(incidentId, '/share'), signal);
}

export function decideIncidentShare(incidentId: string, decision: IncidentShareDecision): Promise<IncidentShareView> {
  return taskApiPostJson<IncidentShareView>(incidentPath(incidentId, '/share'), decision);
}

export function retireIncident(incidentId: string, request: IncidentRetireRequest): Promise<IncidentDetail> {
  return taskApiPostJson<IncidentDetail>(incidentPath(incidentId, '/retire'), request);
}

export function listSubs(signal?: AbortSignal): Promise<SubOption[]> {
  return taskApiGet<SubOption[]>('/postings/subs', signal);
}
