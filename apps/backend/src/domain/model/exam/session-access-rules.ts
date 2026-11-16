import { ExamSessionAccessDeniedError } from '#domain/entity/exam/exam-session-access-denied.error.js';

export interface SessionAccessRecord {
  readonly sessionId: string;
  readonly accessTokenHash: string | null;
}

export type TokenMatcher = (token: string, hash: string) => boolean;

export function requirePresentedToken(target: string, presentedToken: string | null): string {
  if (presentedToken === null) {
    throw new ExamSessionAccessDeniedError(target, 'missing_token');
  }
  return presentedToken;
}

export function assertSessionAccess(record: SessionAccessRecord, token: string, matches: TokenMatcher): void {
  if (record.accessTokenHash === null) {
    throw new ExamSessionAccessDeniedError(record.sessionId, 'legacy_session');
  }
  if (!matches(token, record.accessTokenHash)) {
    throw new ExamSessionAccessDeniedError(record.sessionId, 'token_mismatch');
  }
}

export function findSessionOpenedBy(
  records: readonly SessionAccessRecord[],
  token: string,
  matches: TokenMatcher,
): string | null {
  const opened = records.find((record) => record.accessTokenHash !== null && matches(token, record.accessTokenHash));
  return opened?.sessionId ?? null;
}
