import { Inject, Injectable } from '@nestjs/common';

import { ExamSessionNotFoundError } from '#domain/entity/exam/exam-session-not-found.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import {
  assertSessionAccess,
  findSessionOpenedBy,
  requirePresentedToken,
  type TokenMatcher,
} from '#domain/model/exam/session-access-rules.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import {
  SESSION_ACCESS_TOKENS,
  type SessionAccessTokens,
} from '#domain/repository/exam/session-access-token.repository.js';

@Injectable()
export class SessionAuthorizationService {
  private readonly matches: TokenMatcher;

  constructor(
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(SESSION_ACCESS_TOKENS) private readonly tokens: SessionAccessTokens,
  ) {
    this.matches = (token, hash) => this.tokens.matches(token, hash);
  }

  async register(session: ExamSession): Promise<string> {
    const issued = this.tokens.issue();
    await this.sessions.create(session, issued.hash);
    return issued.token;
  }

  async authorize(sessionId: string, presentedToken: string | null): Promise<void> {
    const token = requirePresentedToken(sessionId, presentedToken);
    const record = await this.sessions.findAccess(sessionId);
    if (record === null) {
      throw new ExamSessionNotFoundError(sessionId);
    }
    assertSessionAccess(record, token, this.matches);
  }

  async findOwnSessionId(examId: string, candidateId: string, presentedToken: string | null): Promise<string | null> {
    const token = requirePresentedToken(examId, presentedToken);
    const records = await this.sessions.listAccess(examId, candidateId);
    return findSessionOpenedBy(records, token, this.matches);
  }
}
