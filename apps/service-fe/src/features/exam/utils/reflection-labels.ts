import type { AnswerSaveState, ReflectionKind } from '@/features/exam/types/reflection';

export const MAX_REFLECTION_ANSWER_LENGTH = 3000;

const KIND_LABELS: Record<ReflectionKind, string> = {
  diagnosis: '원인 진단',
  prevention: '장애 예방',
  design: '설계 이유',
  ai_collaboration: 'AI 활용',
};

const SAVE_STATE_LABELS: Record<AnswerSaveState, string> = {
  idle: '',
  pending: '입력 중…',
  saving: '저장 중…',
  saved: '자동 저장됨',
  error: '저장 실패 · 다시 입력하면 재시도합니다',
};

export function reflectionKindLabel(kind: ReflectionKind): string {
  return KIND_LABELS[kind];
}

export function saveStateLabel(state: AnswerSaveState): string {
  return SAVE_STATE_LABELS[state];
}
