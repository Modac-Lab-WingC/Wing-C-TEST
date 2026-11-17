import { validationError } from '#presentation/filter/api-error.js';

import type { SubmitRequest } from '#application/service/exam/exam-run.service.js';
import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import { asRecord } from '#domain/model/common/json-value.js';
import type { PreviewRequest } from '#domain/repository/exam/exam-preview.repository.js';

export function readBodyString(body: unknown, key: string, maxLength: number): string {
  if (typeof body !== 'object' || body === null) {
    throw validationError('요청 본문이 필요합니다.');
  }
  const value = (body as Record<string, unknown>)[key];
  if (typeof value !== 'string' || value.length > maxLength) {
    throw validationError(`${key} 는 ${String(maxLength)}자 이하 문자열이어야 합니다.`);
  }
  return value;
}

const PREVIEW_METHODS: readonly string[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const MAX_PREVIEW_PATH_LENGTH = 2000;
const MAX_PREVIEW_BODY_LENGTH = 100_000;
const MAX_CONTENT_TYPE_LENGTH = 100;
const PREVIEW_PATH_PATTERN = /^\/(?!\/)\S*$/;

function optionalString(record: Record<string, unknown>, key: string, maxLength: number): string | null {
  const value = record[key];
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string' || value.length > maxLength) {
    throw validationError(`${key} 는 ${String(maxLength)}자 이하 문자열이어야 합니다.`);
  }
  return value;
}

export function readPreviewRequest(body: unknown): PreviewRequest {
  const record = asRecord(body);
  const method = typeof record.method === 'string' ? record.method.toUpperCase() : '';
  if (!PREVIEW_METHODS.includes(method)) {
    throw validationError(`method 는 ${PREVIEW_METHODS.join('·')} 중 하나여야 합니다.`);
  }
  const path = readBodyString(body, 'path', MAX_PREVIEW_PATH_LENGTH);
  if (!PREVIEW_PATH_PATTERN.test(path)) {
    throw validationError('path 는 / 로 시작하는 경로여야 합니다.');
  }
  return {
    method,
    path,
    body: optionalString(record, 'body', MAX_PREVIEW_BODY_LENGTH),
    contentType: optionalString(record, 'contentType', MAX_CONTENT_TYPE_LENGTH),
  };
}

export function readStage(body: unknown): ExamStage | null {
  const stage = asRecord(body).stage;
  if (stage === undefined || stage === null) {
    return null;
  }
  if (stage !== 'stage1' && stage !== 'stage2') {
    throw validationError('stage 는 stage1 또는 stage2 여야 합니다.');
  }
  return stage;
}

export function readSubmitRequest(body: unknown): SubmitRequest {
  return { stage: readStage(body), final: asRecord(body).final === true };
}
