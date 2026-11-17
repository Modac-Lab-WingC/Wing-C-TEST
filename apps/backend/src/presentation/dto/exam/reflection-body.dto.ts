import { validationError } from '#presentation/filter/api-error.js';

const POSITION_PATTERN = /^[1-9]$/;

export function readReflectionPosition(raw: string): number {
  if (!POSITION_PATTERN.test(raw)) {
    throw validationError('position 은 1~9 사이 정수여야 합니다.');
  }
  return Number(raw);
}
