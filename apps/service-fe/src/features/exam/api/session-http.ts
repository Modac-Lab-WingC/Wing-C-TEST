import { sessionTokenHeaders, sessionTokenOf } from '@/features/exam/utils/session-access';
import { getJson as getSharedJson, sendJson as sendSharedJson } from '@/shared/api/http-client';

const SESSION_PATH = /^\/exam-sessions\/([^/?]+)/;

function tokenForPath(path: string): string | null {
  const match = SESSION_PATH.exec(path);
  const encodedId = match?.[1];
  return encodedId === undefined ? null : sessionTokenOf(decodeURIComponent(encodedId));
}

function withSessionToken(path: string, headers?: HeadersInit): Headers {
  const merged = new Headers(headers);
  new Headers(sessionTokenHeaders(tokenForPath(path))).forEach((value, name) => {
    merged.set(name, value);
  });
  return merged;
}

export function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  return getSharedJson<T>(path, { ...init, headers: withSessionToken(path, init?.headers) });
}

export function sendJson<T>(method: 'POST' | 'PUT', path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  return sendSharedJson<T>(method, path, body, { signal, headers: withSessionToken(path) });
}
