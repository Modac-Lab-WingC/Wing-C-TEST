import { validationError } from '#presentation/filter/api-error.js';

import type { SubmitRequest } from '#application/service/exam/exam-run.service.js';
import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import { asRecord } from '#domain/model/common/json-value.js';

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
