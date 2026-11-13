import { HttpException, HttpStatus } from '@nestjs/common';

import { ApiError, type ApiErrorCode } from './api-error.js';

const KNOWN_STATUSES = new Map<number, { code: ApiErrorCode; message: string }>([
  [HttpStatus.BAD_REQUEST, { code: 'bad_request', message: '잘못된 요청입니다.' }],
  [HttpStatus.UNAUTHORIZED, { code: 'unauthorized', message: '인증이 필요합니다.' }],
  [HttpStatus.FORBIDDEN, { code: 'forbidden', message: '접근할 수 없습니다.' }],
  [HttpStatus.NOT_FOUND, { code: 'not_found', message: '찾을 수 없습니다.' }],
  [HttpStatus.CONFLICT, { code: 'conflict', message: '현재 상태와 충돌합니다.' }],
  [HttpStatus.PAYLOAD_TOO_LARGE, { code: 'file_too_large', message: '요청 본문이 너무 큽니다.' }],
  [HttpStatus.UNPROCESSABLE_ENTITY, { code: 'validation_error', message: '요청 형식이 올바르지 않습니다.' }],
  [HttpStatus.TOO_MANY_REQUESTS, { code: 'too_many_requests', message: '요청이 너무 많습니다.' }],
  [HttpStatus.SERVICE_UNAVAILABLE, { code: 'service_unavailable', message: '일시적으로 사용할 수 없습니다.' }],
]);

const FIRST_SERVER_ERROR_STATUS: number = HttpStatus.INTERNAL_SERVER_ERROR;
const SERVICE_UNAVAILABLE_STATUS: number = HttpStatus.SERVICE_UNAVAILABLE;

const FALLBACK_CLIENT_ERROR = { code: 'bad_request', message: '잘못된 요청입니다.' } as const;

export function isServerErrorStatus(status: number): boolean {
  return status >= FIRST_SERVER_ERROR_STATUS && status !== SERVICE_UNAVAILABLE_STATUS;
}

export function fromHttpException(exception: HttpException): ApiError {
  const status = exception.getStatus();
  const known = KNOWN_STATUSES.get(status) ?? FALLBACK_CLIENT_ERROR;
  return new ApiError(status, known.code, known.message);
}
