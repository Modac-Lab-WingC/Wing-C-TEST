export const EXAM_SESSION_TOKEN_HEADER = 'x-exam-session-token';

const MAX_TOKEN_LENGTH = 200;

export function parseSessionToken(raw: unknown): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const token = raw.trim();
  return token === '' || token.length > MAX_TOKEN_LENGTH ? null : token;
}
