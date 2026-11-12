import type { ExamSession, ExamStage } from '@/features/exam/types/exam';

const STAGE_NAMES: Record<ExamStage, string> = { stage1: '1단계', stage2: '2단계' };

export function isFinished(session: ExamSession): boolean {
  return session.finishedAt !== null;
}

export function stageName(stage: ExamStage): string {
  return STAGE_NAMES[stage];
}

export function progressLabel(session: ExamSession): string {
  return isFinished(session) ? '최종 제출 완료' : `${stageName(session.stage)} 진행 중`;
}

export function submitLabel(session: ExamSession, stage: ExamStage): string {
  if (isFinished(session)) {
    return '최종 제출 완료';
  }
  if (stage === 'stage2') {
    return '최종 제출';
  }
  return session.submittedStages.includes('stage1') ? '1단계 다시 제출' : '1단계 제출';
}
