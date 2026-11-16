export const SESSION_TOKEN_HEADER = 'X-Exam-Session-Token';

const TOKENS_KEY = 'wing.exam.sessionTokens';
const LATEST_KEY = 'wing.exam.latestSessions';

type StoredMap = Record<string, string>;

function readMap(key: string): StoredMap {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return typeof parsed === 'object' && parsed !== null ? (parsed as StoredMap) : {};
  } catch {
    return {};
  }
}

function writeEntry(key: string, entryKey: string, value: string): void {
  try {
    window.localStorage.setItem(key, JSON.stringify({ ...readMap(key), [entryKey]: value }));
  } catch {
    return;
  }
}

function latestKeyOf(examId: string, candidateId: string): string {
  return `${examId}:${candidateId}`;
}

export interface SessionAccess {
  sessionId: string;
  examId: string;
  candidateId: string;
  token: string;
}

export function rememberSessionAccess(access: SessionAccess): void {
  writeEntry(TOKENS_KEY, access.sessionId, access.token);
  writeEntry(LATEST_KEY, latestKeyOf(access.examId, access.candidateId), access.sessionId);
}

export function sessionTokenOf(sessionId: string): string | null {
  const token = readMap(TOKENS_KEY)[sessionId];
  return typeof token === 'string' ? token : null;
}

export function latestSessionTokenOf(examId: string, candidateId: string): string | null {
  const sessionId = readMap(LATEST_KEY)[latestKeyOf(examId, candidateId)];
  return typeof sessionId === 'string' ? sessionTokenOf(sessionId) : null;
}

export function sessionTokenHeaders(token: string | null): HeadersInit {
  return token === null ? {} : { [SESSION_TOKEN_HEADER]: token };
}
