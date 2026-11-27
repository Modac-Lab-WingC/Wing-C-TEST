import type { FlagVerdict } from '@/features/build/types/build';

const NOT_A_TRAP_HEAD = '함정 아님(채점 유지): ';
const OVERLAP_MARK = '구별 불가(겹침)';
const NEUTRALIZED_MARK = '구별 불가(무력화)';
const RETRYABLE_MARK = '다시 빌드해 볼 수 있음';

export type NotATrapKind = 'overlap' | 'neutralized' | 'unknown';

export const NOT_A_TRAP_VERDICT: FlagVerdict = 'accepted_risk';

export function isNotATrap(text: string): boolean {
  return text.startsWith(NOT_A_TRAP_HEAD);
}

export function notATrapKind(text: string): NotATrapKind {
  if (text.includes(OVERLAP_MARK)) {
    return 'overlap';
  }
  return text.includes(NEUTRALIZED_MARK) ? 'neutralized' : 'unknown';
}

export function isRetryableBuildError(error: string | null | undefined): boolean {
  return error?.includes(RETRYABLE_MARK) === true;
}
