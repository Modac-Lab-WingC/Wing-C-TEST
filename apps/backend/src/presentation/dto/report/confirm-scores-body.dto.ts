import type { ConfirmScoresRequest } from '#application/service/report/report-confirm.service.js';
import { asArray, asRecord } from '#domain/model/common/json-value.js';
import { MAX_EDIT_REASON_LENGTH, type ScoreDraftInput } from '#domain/model/report/score-confirmation-rules.js';
import { validationError } from '#presentation/filter/api-error.js';

function readDraft(value: unknown): ScoreDraftInput {
  const record = asRecord(value);
  if (typeof record.criterionId !== 'string' || record.criterionId === '') {
    throw validationError('scores[].criterionId 는 문자열이어야 합니다.');
  }
  if (record.score !== null && typeof record.score !== 'number') {
    throw validationError('scores[].score 는 숫자 또는 null 이어야 합니다.');
  }
  const editReason = record.editReason ?? '';
  if (typeof editReason !== 'string' || editReason.length > MAX_EDIT_REASON_LENGTH) {
    throw validationError(`scores[].editReason 는 ${String(MAX_EDIT_REASON_LENGTH)}자 이하 문자열이어야 합니다.`);
  }
  return { criterionId: record.criterionId, score: record.score, editReason };
}

export function readConfirmScoresRequest(body: unknown): ConfirmScoresRequest {
  const record = asRecord(body);
  if (typeof record.scoringVersion !== 'number' || !Number.isInteger(record.scoringVersion)) {
    throw validationError('scoringVersion 은 정수여야 합니다.');
  }
  if (!Array.isArray(record.scores)) {
    throw validationError('scores 는 배열이어야 합니다.');
  }
  return { scoringVersion: record.scoringVersion, scores: asArray(record.scores).map(readDraft) };
}
