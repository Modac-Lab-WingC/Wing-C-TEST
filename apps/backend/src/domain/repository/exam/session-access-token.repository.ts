export const SESSION_ACCESS_TOKENS = Symbol('SessionAccessTokens');

export interface IssuedSessionAccessToken {
  readonly token: string;
  readonly hash: string;
}

export interface SessionAccessTokens {
  issue(): IssuedSessionAccessToken;
  matches(token: string, hash: string): boolean;
}
