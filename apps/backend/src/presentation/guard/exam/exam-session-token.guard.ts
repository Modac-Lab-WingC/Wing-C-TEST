import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { SessionAuthorizationService } from '#application/service/exam/session-authorization.service.js';
import { mapExamErrors } from '#presentation/controller/exam/exam-http-error.js';
import { EXAM_SESSION_TOKEN_HEADER, parseSessionToken } from '#presentation/dto/exam/session-token.dto.js';

interface SessionScopedRequest {
  readonly params: Readonly<Record<string, string | undefined>>;
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
}

@Injectable()
export class ExamSessionTokenGuard implements CanActivate {
  constructor(private readonly authorization: SessionAuthorizationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SessionScopedRequest>();
    const sessionId = request.params.sessionId ?? '';
    const token = parseSessionToken(request.headers[EXAM_SESSION_TOKEN_HEADER]);
    await mapExamErrors(() => this.authorization.authorize(sessionId, token));
    return true;
  }
}
