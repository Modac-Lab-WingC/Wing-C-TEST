import type { ReflectionView } from '@/features/exam/types/reflection';
import { getJson, sendJson } from '@/features/exam/api/session-http';

function reflectionPath(sessionId: string, suffix = ''): string {
  return `/exam-sessions/${encodeURIComponent(sessionId)}/reflection${suffix}`;
}

export function getReflection(sessionId: string, signal?: AbortSignal): Promise<ReflectionView> {
  return getJson<ReflectionView>(reflectionPath(sessionId), { signal });
}

export function saveReflectionAnswer(sessionId: string, position: number, answer: string): Promise<void> {
  return sendJson<undefined>('PUT', reflectionPath(sessionId, `/answers/${String(position)}`), { answer });
}

export function completeReflection(sessionId: string): Promise<ReflectionView> {
  return sendJson<ReflectionView>('POST', reflectionPath(sessionId, '/complete'));
}
