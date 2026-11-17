export type SessionAccessDenial = 'missing_token' | 'token_mismatch' | 'legacy_session';

const DENIAL_MESSAGES: Record<SessionAccessDenial, string> = {
  missing_token: '응시 세션 토큰이 필요합니다',
  token_mismatch: '이 응시 세션에 접근할 수 없습니다',
  legacy_session: '접근 토큰 없이 만들어진 이전 응시 세션이라 열 수 없습니다',
};

export class ExamSessionAccessDeniedError extends Error {
  constructor(
    readonly target: string,
    readonly reason: SessionAccessDenial,
  ) {
    super(`${DENIAL_MESSAGES[reason]}: ${target}`);
    this.name = 'ExamSessionAccessDeniedError';
  }
}
