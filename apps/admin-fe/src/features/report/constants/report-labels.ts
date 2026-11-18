import type { ExamStage, ReportStatus, TimelineKind } from '@/features/report/types/report';

export const REPORT_STATUSES: ReportStatus[] = ['in_progress', 'submitted', 'scored', 'confirmed'];

export const STATUS_LABEL: Record<ReportStatus, string> = {
  in_progress: '진행 중',
  submitted: '제출',
  scored: '채점 완료',
  confirmed: '확정',
};

export const STAGE_LABEL: Record<ExamStage, string> = {
  stage1: '1단계',
  stage2: '2단계',
};

export const TIMELINE_KIND_LABEL: Record<TimelineKind, string> = {
  session_start: '시작',
  material_request: '자료 요청',
  facilitator_question: '진행자 질문',
  candidate_message: 'AI에게 질문',
  assistant_reply: 'AI 답변',
  assistant_blocked: 'AI 거절',
  assistant_code_edit: 'AI 코드 수정',
  stage_start: '단계 시작',
  submit: '제출',
  reflection_answer: '후속 질문 답',
};

export const CRITERION_SHORT_LABEL: Record<string, string> = {
  'comp:sw.rest_api': 'REST API',
  'comp:sw.arch': '아키텍처',
  'comp:sw.perf': '성능',
};

export const MAX_SCORE = 5;

export const SCORE_OPTIONS = Array.from({ length: MAX_SCORE }, (_, index) => index + 1);

export const HELD_SCORE_LABEL = '보류';

export const SECONDS_PER_MINUTE = 60;
