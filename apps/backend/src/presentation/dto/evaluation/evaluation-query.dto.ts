import type { EvaluationSessionFilter } from '#domain/entity/evaluation/evaluation-record.entity.js';
import { validationError } from '#presentation/filter/api-error.js';

const MAX_EXAM_ID_LENGTH = 100;
const EXAM_ID_PATTERN = /^[A-Za-z0-9._-]+$/;
const BOOLEAN_VALUES: ReadonlyMap<string, boolean> = new Map([
  ['true', true],
  ['1', true],
  ['false', false],
  ['0', false],
]);

function parseFinishedOnly(value: unknown): boolean {
  if (value === undefined || value === '') {
    return false;
  }
  const parsed = typeof value === 'string' ? BOOLEAN_VALUES.get(value.toLowerCase()) : undefined;
  if (parsed === undefined) {
    throw validationError('finishedOnly 는 true 또는 false 로 입력해 주세요.');
  }
  return parsed;
}

function parseExamId(value: unknown): string | null {
  if (value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'string' || value.length > MAX_EXAM_ID_LENGTH || !EXAM_ID_PATTERN.test(value)) {
    throw validationError('examId 는 1~100자의 영문·숫자·._- 로 입력해 주세요.');
  }
  return value;
}

export function parseEvaluationFilter(finishedOnly: unknown, examId: unknown): EvaluationSessionFilter {
  return { finishedOnly: parseFinishedOnly(finishedOnly), examId: parseExamId(examId) };
}
