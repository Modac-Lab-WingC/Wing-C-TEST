import type { AiScoringMeta, JobInfo, TaskInfo } from '@/features/report/types/report';

export const SMILEGATE_BACKEND_JOB: JobInfo = {
  postingId: 'smilegate_2026#004',
  company: '스마일게이트',
  title: '게임 플랫폼 백엔드 개발자',
};

export const CONNECTION_TIMEOUT_TASK: TaskInfo = {
  examId: 'ct-sample-r1',
  title: '길드전 점수 집계 서비스 커넥션 획득 타임아웃 진단',
  stageOneMinutes: 60,
  stageTwoMinutes: 20,
  assistantModel: 'gemini-3.8-flash',
};

export const MOCK_AI_SCORING: AiScoringMeta = {
  version: 1,
  model: 'claude-sonnet-5-5',
  promptVersion: 'prompt-v1',
  scoredAt: '2026-11-11T10:00:00+09:00',
};

export const RESULT_CRITERIA = {
  restApi: { criterionId: 'comp:sw.rest_api', label: 'REST API 설계·개발' },
  architecture: { criterionId: 'comp:sw.arch', label: 'SW 아키텍처·구조 설계' },
  performance: { criterionId: 'comp:sw.perf', label: '서비스 성능 튜닝·대용량 트래픽 처리' },
};

export const PROCESS_CRITERIA = {
  delegation: { criterionId: 'delegation', label: '맡기기' },
  communication: { criterionId: 'communication', label: '소통' },
  verification: { criterionId: 'verification', label: '검증' },
  responsibility: { criterionId: 'responsibility', label: '책임' },
};
