import { HttpException, HttpStatus } from '@nestjs/common';

export type ApiErrorCode =
  | 'bad_request'
  | 'validation_error'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'exam_not_found'
  | 'session_not_found'
  | 'user_not_found'
  | 'report_session_not_found'
  | 'conflict'
  | 'user_email_taken'
  | 'workspace_path_exists'
  | 'exam_rule_violation'
  | 'file_too_large'
  | 'too_many_requests'
  | 'exam_run_failed'
  | 'service_unavailable'
  | 'internal_error';

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string };
}

export class ApiError extends HttpException {
  constructor(
    status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message, status);
    this.name = 'ApiError';
  }

  toBody(): ApiErrorBody {
    return { error: { code: this.code, message: this.message } };
  }
}

export function validationError(message: string): ApiError {
  return new ApiError(HttpStatus.BAD_REQUEST, 'validation_error', message);
}

export function internalError(): ApiError {
  return new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, 'internal_error', '내부 오류');
}
