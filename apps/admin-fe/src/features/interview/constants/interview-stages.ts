import type { InterviewStage } from '@/features/interview/types/interview';

export interface InterviewStepInfo {
  no: number;
  label: string;
}

export const INTERVIEW_STEPS: readonly InterviewStepInfo[] = [
  { no: 1, label: '공고' },
  { no: 2, label: '팀 맥락' },
  { no: 3, label: '사례 대화' },
  { no: 4, label: '처음 대응' },
  { no: 5, label: '성공 기준' },
  { no: 6, label: '사례·답안 확인' },
  { no: 7, label: '역량' },
  { no: 8, label: '과제 검토' },
  { no: 9, label: '승인' },
];

export const STAGE_STEP: Readonly<Record<InterviewStage, number>> = {
  scope_interview: 2,
  incident_interview: 3,
  trap_interview: 4,
  success_interview: 5,
  incident_review: 6,
  competencies: 7,
  task_review: 8,
  approved: 9,
  discarded: 0,
};

export const STAGE_LABEL: Readonly<Record<InterviewStage, string>> = {
  scope_interview: '팀 맥락',
  incident_interview: '사례 대화',
  trap_interview: '처음 시도한 대응',
  success_interview: '성공 기준',
  incident_review: '사례·답안 확인',
  competencies: '역량 고르기',
  task_review: '과제 검토',
  approved: '승인됨',
  discarded: '폐기됨',
};

export const MISSING_LABEL: Readonly<Record<string, string>> = {
  symptom: '증상',
  root_cause: '원인',
  accepted_fixes: '인정할 조치',
  naive_fix: '처음 대응',
  why_naive_fails: '처음 대응이 실패한 이유',
  conditions: '조건',
};

export const PSEUDONYM_NOTICE = '이름·연락처·회사명은 [PERSON_1] 같은 표시로 가려져 저장되고 AI 에도 가린 글만 갑니다.';
