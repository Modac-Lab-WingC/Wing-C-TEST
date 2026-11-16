import type { ConfirmOptions } from '@/shared/providers/confirm-context';

import type { ExamStage } from '@/features/exam/types/exam';

export type SubmitKind = 'stage1' | 'stage1-again' | 'final';

const SUBMIT_CONFIRM: Record<SubmitKind, ConfirmOptions> = {
  stage1: {
    title: '1단계를 제출할까요?',
    description:
      '지금 코드로 1단계를 제출합니다. 채점이 끝날 때까지 잠시 기다리면 다음 단계로 넘어갑니다.\n채점 중에는 코드를 고치거나 다시 제출할 수 없습니다.',
    confirmLabel: '1단계 제출',
  },
  'stage1-again': {
    title: '1단계를 다시 제출할까요?',
    description: '지금 코드로 1단계 제출 기록을 하나 더 남깁니다. 2단계 진행에는 영향이 없습니다.',
    confirmLabel: '다시 제출',
  },
  final: {
    title: '최종 제출할까요?',
    description:
      '제출하면 더 이상 수정할 수 없고 마무리 질문으로 넘어갑니다.\n코드·파일·자료·질문·AI 도우미를 더 이상 쓸 수 없고, 되돌릴 수 없습니다.',
    confirmLabel: '최종 제출',
    destructive: true,
  },
};

export function submitKind(stage: ExamStage, submittedStages: readonly ExamStage[]): SubmitKind {
  if (stage === 'stage2') {
    return 'final';
  }
  return submittedStages.includes('stage1') ? 'stage1-again' : 'stage1';
}

export function submitConfirm(kind: SubmitKind): ConfirmOptions {
  return SUBMIT_CONFIRM[kind];
}
