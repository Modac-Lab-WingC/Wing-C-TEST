import { getJson } from '@/shared/api/http-client';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  uptimeSeconds: number;
}

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return getJson<HealthResponse>('/health', { signal });
}
