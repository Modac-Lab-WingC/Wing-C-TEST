import type { InterviewStage } from '@/features/interview/types/interview';

export const INTERVIEW_DELETE_CONFIRM =
  '인터뷰를 삭제합니다. 인터뷰 대화와 과제 초안이 모두 지워지고 되돌릴 수 없습니다. 계속할까요?';

export function canDeleteInterview(stage: InterviewStage): boolean {
  return stage !== 'approved';
}
