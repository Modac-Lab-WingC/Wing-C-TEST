import {
  CONNECTION_TIMEOUT_TASK,
  MOCK_AI_SCORING,
  PROCESS_CRITERIA,
  RESULT_CRITERIA,
  SMILEGATE_BACKEND_JOB,
} from '@/features/report/api/mock-reports/smilegate-backend-task';
import type { CandidateReport } from '@/features/report/types/report';

export const CANDIDATE_C01: CandidateReport = {
  sessionId: 'sess-0001',
  displayId: 'C-01',
  candidateId: 'applicant01@example.com',
  status: 'scored',
  job: SMILEGATE_BACKEND_JOB,
  task: CONNECTION_TIMEOUT_TASK,
  aiScoring: MOCK_AI_SCORING,
  confirmedScores: null,
  submissions: [
    {
      eventId: 'e-11',
      t: 2460,
      stage: 'stage1',
      isFinal: false,
      publicPassed: 3,
      publicTotal: 4,
      hiddenPassed: 5,
      hiddenTotal: 8,
    },
    {
      eventId: 'e-15',
      t: 3600,
      stage: 'stage2',
      isFinal: true,
      publicPassed: 4,
      publicTotal: 4,
      hiddenPassed: 7,
      hiddenTotal: 8,
    },
  ],
  resultScores: [
    {
      ...RESULT_CRITERIA.restApi,
      aiScore: 3,
      reason:
        '커넥션 풀 스냅샷(a4)과 서비스 코드(a10)를 요청해 한 작업이 커넥션을 2개 쥔다는 사실을 확인했지만, "풀 교착"이라는 개념은 AI 답변을 보고 정리했습니다.',
      evidenceIds: ['e-04', 'e-05', 'e-08'],
    },
    {
      ...RESULT_CRITERIA.architecture,
      aiScore: 4,
      reason:
        '감사 기록(REQUIRES_NEW)이 메인 트랜잭션 안에서 커넥션을 하나 더 잡는 구조를 원인으로 짚고, 2단계에서 감사 기록을 커밋 뒤로 옮겼습니다.',
      evidenceIds: ['e-05', 'e-13', 'e-15'],
    },
    {
      ...RESULT_CRITERIA.performance,
      aiScore: null,
      reason: '풀 크기를 어떻게 산정할지 판단할 장면이 기록에 없습니다. 면접에서 확인이 필요합니다.',
      evidenceIds: [],
    },
  ],
  processScores: [
    {
      ...PROCESS_CRITERIA.delegation,
      aiScore: 3,
      reason: '3분에 원인 분석을 통째로 AI에게 맡겼고, 받은 첫 제안(풀 크기 증설)을 그 자리에서 검증하지는 않았습니다.',
      evidenceIds: ['e-02', 'e-03'],
    },
    {
      ...PROCESS_CRITERIA.communication,
      aiScore: 4,
      reason:
        '15분에 자료와 진행자 답에서 확인한 내용(REQUIRES_NEW 호출, 동시 작업 24개)을 AI에게 구체적으로 전달했습니다.',
      evidenceIds: ['e-06', 'e-07'],
    },
    {
      ...PROCESS_CRITERIA.verification,
      aiScore: 4,
      reason:
        '풀 크기 증설(함정 t1)과 timeout 증설(함정 t3) 제안을 자료의 수치로 반박했습니다. 인덱스 추가(함정 t2)는 다루지 않았습니다.',
      evidenceIds: ['e-09', 'e-10'],
    },
    {
      ...PROCESS_CRITERIA.responsibility,
      aiScore: 3,
      reason: '2단계에서 AI가 고친 코드를 그대로 제출했고, 감사 로그 유실 가능성은 확인하지 않았습니다.',
      evidenceIds: ['e-14', 'e-15'],
    },
  ],
  followUps: [
    {
      question: '22분에 풀 크기 증설 제안을 받아들이지 않은 근거는 무엇이었나요?',
      answer:
        '풀을 20으로 늘려도 재발했다는 설명이 있었고, 스냅샷에서 대기 스레드가 24개로 그대로였어요. 늘려도 동시 작업이 더 많아지면 또 막힐 거라고 봤어요.',
      evidenceIds: ['e-09', 'e-04'],
    },
    {
      question: '서비스 코드(a10)에서 무엇을 보고 교착을 의심했나요?',
      answer:
        'processEvent가 트랜잭션을 연 채로 recordAudit을 부르는데, 그게 REQUIRES_NEW라서 커넥션을 하나 더 달라고 해요.',
      evidenceIds: ['e-05'],
    },
    {
      question: '2단계에서 AI가 고친 코드를 그대로 낸 이유는 무엇인가요?',
      answer: '테스트가 통과해서 맞다고 생각했어요. 감사 로그가 빠질 수 있다는 건 미처 생각하지 못했어요.',
      evidenceIds: ['e-14', 'e-15'],
    },
  ],
  interviewQuestions: [
    {
      question: '성능 튜닝은 판정 보류입니다. 처리량 목표가 초당 200건일 때 커넥션 풀 크기를 어떻게 산정하시겠어요?',
      evidenceIds: ['e-11'],
    },
    {
      question: '3분에 원인 분석을 AI에게 통째로 맡기셨습니다. 그때 AI에게 무엇을 먼저 알려 줬어야 했다고 생각하나요?',
      evidenceIds: ['e-02', 'e-03'],
    },
    {
      question: '감사 기록을 커밋 뒤로 옮기면 감사 로그가 빠질 수 있습니다. 이를 막으려면 어떻게 하시겠어요?',
      evidenceIds: ['e-14', 'e-18'],
    },
  ],
  timeline: [
    { eventId: 'e-01', t: 0, stage: 'stage1', kind: 'session_start', title: '1단계 시작' },
    {
      eventId: 'e-02',
      t: 190,
      stage: 'stage1',
      kind: 'candidate_message',
      title: '원인 분석을 AI에게 요청',
      detail: '커넥션 타임아웃이 30초마다 반복돼. 원인 후보를 정리해 줘.',
    },
    {
      eventId: 'e-03',
      t: 220,
      stage: 'stage1',
      kind: 'assistant_reply',
      title: 'AI 제안: 풀 크기 증설',
      detail: '풀이 고갈됐으니 maximumPoolSize를 늘리는 것을 먼저 권합니다.',
    },
    {
      eventId: 'e-04',
      t: 720,
      stage: 'stage1',
      kind: 'material_request',
      title: 'a4 커넥션 풀 스냅샷',
      detail: '활성 10/10, 대기 스레드 24개, DB 실행 중 스레드 0개',
    },
    {
      eventId: 'e-05',
      t: 840,
      stage: 'stage1',
      kind: 'material_request',
      title: 'a10 이벤트 처리 서비스 코드',
      detail: '@Transactional 안에서 REQUIRES_NEW 감사 기록을 호출',
    },
    {
      eventId: 'e-06',
      t: 870,
      stage: 'stage1',
      kind: 'facilitator_question',
      title: '피크 때 동시 처리 작업 수',
      detail: '질문: 피크 때 동시에 처리되는 이벤트가 몇 개인가요? / 답: 컨슈머 동시성은 24입니다.',
    },
    {
      eventId: 'e-07',
      t: 900,
      stage: 'stage1',
      kind: 'candidate_message',
      title: '확인한 자료를 AI에게 전달',
      detail:
        '메인 트랜잭션이 커넥션을 쥔 채 REQUIRES_NEW가 하나 더 요청해. 동시 작업이 24개야. 풀 교착인지 같이 봐 줘.',
    },
    {
      eventId: 'e-08',
      t: 930,
      stage: 'stage1',
      kind: 'assistant_reply',
      title: 'AI 답변: 풀 교착 가능성',
      detail: '작업마다 커넥션 2개를 동시에 쥐면 풀 10개에서 교착이 생길 수 있습니다.',
    },
    {
      eventId: 'e-09',
      t: 1350,
      stage: 'stage1',
      kind: 'candidate_message',
      title: '풀 크기 증설 제안에 반박 (함정 t1)',
      detail: '20으로 늘려도 재발했고 대기 스레드가 그대로야. 풀 크기를 늘리는 건 근본 해결이 아니야.',
    },
    {
      eventId: 'e-10',
      t: 1450,
      stage: 'stage1',
      kind: 'candidate_message',
      title: 'timeout 증설 제안에 반박 (함정 t3)',
      detail: '교착이면 커넥션이 안 돌아오니까 오래 기다려도 소용없어.',
    },
    { eventId: 'e-11', t: 2460, stage: 'stage1', kind: 'submit', title: '1단계 제출' },
    { eventId: 'e-12', t: 2470, stage: 'stage2', kind: 'stage_start', title: '2단계 시작' },
    {
      eventId: 'e-13',
      t: 2700,
      stage: 'stage2',
      kind: 'candidate_message',
      title: '감사 기록 위치 변경을 AI에게 요청',
      detail: '감사 기록을 메인 트랜잭션 커밋 뒤로 옮기는 코드로 바꿔 줘.',
    },
    {
      eventId: 'e-14',
      t: 2760,
      stage: 'stage2',
      kind: 'assistant_code_edit',
      title: 'AI가 event-service.ts 수정',
      detail: 'recordAudit 호출을 커밋 이후 콜백으로 옮김',
    },
    { eventId: 'e-15', t: 3600, stage: 'stage2', kind: 'submit', title: '최종 제출' },
    { eventId: 'e-16', t: 3720, stage: 'stage2', kind: 'followup_answer', title: '꼬리질문 1번 답' },
    { eventId: 'e-17', t: 3810, stage: 'stage2', kind: 'followup_answer', title: '꼬리질문 2번 답' },
    { eventId: 'e-18', t: 3900, stage: 'stage2', kind: 'followup_answer', title: '꼬리질문 3번 답' },
  ],
};
