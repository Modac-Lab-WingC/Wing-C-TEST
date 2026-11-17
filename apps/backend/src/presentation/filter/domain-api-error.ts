import { HttpStatus, Logger } from '@nestjs/common';

import { ExamNotFoundError } from '#domain/entity/exam/exam-not-found.error.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import { ExamRunFailedError } from '#domain/entity/exam/exam-run-failed.error.js';
import { ExamSessionAccessDeniedError } from '#domain/entity/exam/exam-session-access-denied.error.js';
import { ExamSourceUnavailableError } from '#domain/entity/exam/exam-source-unavailable.error.js';
import { ExamSessionNotFoundError } from '#domain/entity/exam/exam-session-not-found.error.js';
import { WorkspacePathTakenError } from '#domain/entity/exam/workspace-path-taken.error.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import { UserEmailTakenError } from '#domain/entity/user/user-email-taken.error.js';
import { UserNotFoundError } from '#domain/entity/user/user-not-found.error.js';

import { ApiError } from './api-error.js';

const logger = new Logger('DomainApiError');

function toNotFoundApiError(error: unknown): ApiError | null {
  if (error instanceof ExamNotFoundError) {
    return new ApiError(HttpStatus.NOT_FOUND, 'exam_not_found', error.message);
  }
  if (error instanceof ExamSessionNotFoundError) {
    return new ApiError(HttpStatus.NOT_FOUND, 'session_not_found', error.message);
  }
  if (error instanceof UserNotFoundError) {
    return new ApiError(HttpStatus.NOT_FOUND, 'user_not_found', error.message);
  }
  if (error instanceof ReportSessionNotFoundError) {
    return new ApiError(HttpStatus.NOT_FOUND, 'report_session_not_found', error.message);
  }
  return null;
}

function toAccessDeniedApiError(error: unknown): ApiError | null {
  if (!(error instanceof ExamSessionAccessDeniedError)) {
    return null;
  }
  if (error.reason === 'missing_token') {
    return new ApiError(HttpStatus.UNAUTHORIZED, 'unauthorized', error.message);
  }
  return new ApiError(HttpStatus.FORBIDDEN, 'forbidden', error.message);
}

export function toDomainApiError(error: unknown): ApiError | null {
  if (error instanceof ExamRuleViolationError) {
    return new ApiError(HttpStatus.BAD_REQUEST, 'exam_rule_violation', error.message);
  }
  if (error instanceof ExamRunFailedError) {
    logger.error(error.message);
    return new ApiError(HttpStatus.SERVICE_UNAVAILABLE, 'exam_run_failed', error.userMessage);
  }
  if (error instanceof ExamSourceUnavailableError) {
    logger.error(`${error.message} (${error.detail})`);
    return new ApiError(HttpStatus.SERVICE_UNAVAILABLE, 'service_unavailable', error.message);
  }
  if (error instanceof UserEmailTakenError) {
    return new ApiError(HttpStatus.CONFLICT, 'user_email_taken', '이미 사용 중인 이메일입니다.');
  }
  if (error instanceof WorkspacePathTakenError) {
    return new ApiError(HttpStatus.CONFLICT, 'workspace_path_exists', error.message);
  }
  return toNotFoundApiError(error) ?? toAccessDeniedApiError(error);
}
