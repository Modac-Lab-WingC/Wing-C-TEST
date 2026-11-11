import {
  CONNECTION_TIMEOUT_TASK,
  MOCK_AI_SCORING,
  PROCESS_CRITERIA,
  RESULT_CRITERIA,
  SMILEGATE_BACKEND_JOB,
} from '@/features/report/api/mock-reports/smilegate-backend-task';
import type { CandidateReport, ReportStatus, RubricScore } from '@/features/report/types/report';

const PLACEHOLDER_REASON = '목록 정렬·필터를 시험하려고 넣은 샘플 데이터입니다.';

interface Criterion {
  criterionId: string;
  label: string;
}

interface ResultScoreInput {
  restApi: number | null;
  architecture: number | null;
  performance: number | null;
}

interface ProcessScoreInput {
  delegation: number | null;
  communication: number | null;
  verification: number | null;
  responsibility: number | null;
}

interface SimpleMockInput {
  sessionId: string;
  displayId: string;
  candidateId: string;
  status: ReportStatus;
  resultScores?: ResultScoreInput;
  processScores?: ProcessScoreInput;
}

function placeholderScore(criterion: Criterion, aiScore: number | null): RubricScore {
  return { ...criterion, aiScore, reason: PLACEHOLDER_REASON, evidenceIds: [] };
}

function toResultScores(scores: ResultScoreInput | undefined): RubricScore[] {
  if (!scores) {
    return [];
  }
  return [
    placeholderScore(RESULT_CRITERIA.restApi, scores.restApi),
    placeholderScore(RESULT_CRITERIA.architecture, scores.architecture),
    placeholderScore(RESULT_CRITERIA.performance, scores.performance),
  ];
}

function toProcessScores(scores: ProcessScoreInput | undefined): RubricScore[] {
  if (!scores) {
    return [];
  }
  return [
    placeholderScore(PROCESS_CRITERIA.delegation, scores.delegation),
    placeholderScore(PROCESS_CRITERIA.communication, scores.communication),
    placeholderScore(PROCESS_CRITERIA.verification, scores.verification),
    placeholderScore(PROCESS_CRITERIA.responsibility, scores.responsibility),
  ];
}

function createSimpleMockReport(input: SimpleMockInput): CandidateReport {
  return {
    sessionId: input.sessionId,
    displayId: input.displayId,
    candidateId: input.candidateId,
    status: input.status,
    job: SMILEGATE_BACKEND_JOB,
    task: CONNECTION_TIMEOUT_TASK,
    submissions: [],
    aiScoring: input.resultScores ? MOCK_AI_SCORING : null,
    confirmedScores: null,
    resultScores: toResultScores(input.resultScores),
    processScores: toProcessScores(input.processScores),
    followUps: [],
    interviewQuestions: [],
    timeline: [{ eventId: 'e-01', t: 0, stage: 'stage1', kind: 'session_start', title: '1단계 시작' }],
  };
}

export const CANDIDATE_C03 = createSimpleMockReport({
  sessionId: 'sess-0003',
  displayId: 'C-03',
  candidateId: 'ab12-0003',
  status: 'in_progress',
});

export const CANDIDATE_C04 = createSimpleMockReport({
  sessionId: 'sess-0004',
  displayId: 'C-04',
  candidateId: 'applicant04@example.com',
  status: 'submitted',
});

export const CANDIDATE_C05 = createSimpleMockReport({
  sessionId: 'sess-0005',
  displayId: 'C-05',
  candidateId: 'ab12-0005',
  status: 'scored',
  resultScores: { restApi: 4, architecture: 5, performance: 4 },
  processScores: { delegation: 5, communication: 4, verification: 5, responsibility: 4 },
});

export const CANDIDATE_C06 = createSimpleMockReport({
  sessionId: 'sess-0006',
  displayId: 'C-06',
  candidateId: '박지원',
  status: 'scored',
  resultScores: { restApi: 2, architecture: null, performance: 3 },
  processScores: { delegation: 2, communication: 3, verification: 2, responsibility: null },
});
