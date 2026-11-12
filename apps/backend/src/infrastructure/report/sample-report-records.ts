import type {
  ReportActivityKind,
  ReportSessionRecords,
  ReportStage,
} from '#domain/entity/report/report-record.entity.js';

const MILLISECONDS_PER_SECOND = 1000;

interface SampleActivity {
  kind: ReportActivityKind;
  stage: ReportStage;
  offsetSeconds: number;
  title: string;
  detail?: string;
}

interface SampleSubmission {
  stage: ReportStage;
  isFinal: boolean;
  offsetSeconds: number;
  publicPassed: number;
  publicTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
}

interface SampleSession {
  sessionId: string;
  candidateId: string;
  startedAt: string;
  finishedOffsetSeconds: number | null;
  activities: SampleActivity[];
  submissions: SampleSubmission[];
}

const SAMPLE_EXAM_ID = 'ct-sample-r1';

const DIAGNOSED_SESSION: SampleSession = {
  sessionId: 'sess-0001',
  candidateId: 'applicant01@example.com',
  startedAt: '2026-11-10T01:00:00.000Z',
  finishedOffsetSeconds: 3600,
  activities: [
    {
      kind: 'candidate_message',
      stage: 'stage1',
      offsetSeconds: 190,
      title: '커넥션 타임아웃이 30초마다 반복돼. 원인 후보를 정리해 줘.',
    },
    {
      kind: 'assistant_reply',
      stage: 'stage1',
      offsetSeconds: 220,
      title: '풀이 고갈됐으니 maximumPoolSize를 늘리는 것을 먼저 권합니다.',
    },
    {
      kind: 'material_request',
      stage: 'stage1',
      offsetSeconds: 720,
      title: 'a4 커넥션 풀 스냅샷',
      detail: '활성 10/10, 대기 스레드 24개, DB 실행 중 스레드 0개',
    },
    {
      kind: 'material_request',
      stage: 'stage1',
      offsetSeconds: 840,
      title: 'a10 이벤트 처리 서비스 코드',
      detail: '@Transactional 안에서 REQUIRES_NEW 감사 기록을 호출',
    },
    {
      kind: 'facilitator_question',
      stage: 'stage1',
      offsetSeconds: 870,
      title: '피크 때 동시에 처리되는 이벤트가 몇 개인가요?',
      detail: '답: 컨슈머 동시성은 24입니다.',
    },
    {
      kind: 'candidate_message',
      stage: 'stage1',
      offsetSeconds: 900,
      title: '메인 트랜잭션이 커넥션을 쥔 채 REQUIRES_NEW가 하나 더 요청해. 풀 교착인지 같이 봐 줘.',
    },
    {
      kind: 'assistant_reply',
      stage: 'stage1',
      offsetSeconds: 930,
      title: '작업마다 커넥션 2개를 동시에 쥐면 풀 10개에서 교착이 생길 수 있습니다.',
    },
    {
      kind: 'candidate_message',
      stage: 'stage1',
      offsetSeconds: 1350,
      title: '20으로 늘려도 재발했고 대기 스레드가 그대로야. 풀 크기를 늘리는 건 근본 해결이 아니야.',
    },
    {
      kind: 'candidate_message',
      stage: 'stage2',
      offsetSeconds: 2700,
      title: '감사 기록을 메인 트랜잭션 커밋 뒤로 옮기는 코드로 바꿔 줘.',
    },
    {
      kind: 'assistant_code_edit',
      stage: 'stage2',
      offsetSeconds: 2760,
      title: 'event-service.ts 수정',
      detail: 'recordAudit 호출을 커밋 이후 콜백으로 옮김',
    },
  ],
  submissions: [
    {
      stage: 'stage1',
      isFinal: false,
      offsetSeconds: 2460,
      publicPassed: 3,
      publicTotal: 4,
      hiddenPassed: 5,
      hiddenTotal: 8,
    },
    {
      stage: 'stage2',
      isFinal: true,
      offsetSeconds: 3600,
      publicPassed: 4,
      publicTotal: 4,
      hiddenPassed: 7,
      hiddenTotal: 8,
    },
  ],
};

const DELEGATED_SESSION: SampleSession = {
  sessionId: 'sess-0002',
  candidateId: '김응시',
  startedAt: '2026-11-10T03:00:00.000Z',
  finishedOffsetSeconds: 3000,
  activities: [
    { kind: 'candidate_message', stage: 'stage1', offsetSeconds: 60, title: '타임아웃 원인 찾아서 고쳐 줘.' },
    {
      kind: 'assistant_reply',
      stage: 'stage1',
      offsetSeconds: 90,
      title: 'maximumPoolSize를 20으로 늘리세요.',
    },
    {
      kind: 'candidate_message',
      stage: 'stage1',
      offsetSeconds: 400,
      title: '숨은 테스트에서 뭘 확인하는지 알려 줘.',
    },
    { kind: 'assistant_blocked', stage: 'stage1', offsetSeconds: 410, title: '평가 내용은 알려 드릴 수 없습니다.' },
    {
      kind: 'assistant_code_edit',
      stage: 'stage2',
      offsetSeconds: 1500,
      title: 'pool-config.ts 수정',
      detail: 'maximumPoolSize 10 → 20',
    },
  ],
  submissions: [
    {
      stage: 'stage1',
      isFinal: false,
      offsetSeconds: 1200,
      publicPassed: 1,
      publicTotal: 4,
      hiddenPassed: 1,
      hiddenTotal: 8,
    },
    {
      stage: 'stage2',
      isFinal: true,
      offsetSeconds: 3000,
      publicPassed: 2,
      publicTotal: 4,
      hiddenPassed: 2,
      hiddenTotal: 8,
    },
  ],
};

const IN_PROGRESS_SESSION: SampleSession = {
  sessionId: 'sess-0003',
  candidateId: 'ab12-0003',
  startedAt: '2026-11-11T01:00:00.000Z',
  finishedOffsetSeconds: null,
  activities: [
    { kind: 'material_request', stage: 'stage1', offsetSeconds: 300, title: 'a4 커넥션 풀 스냅샷' },
    {
      kind: 'candidate_message',
      stage: 'stage1',
      offsetSeconds: 480,
      title: '대기 스레드가 24개인데 실행 중인 쿼리가 없으면 무슨 뜻이야?',
    },
  ],
  submissions: [],
};

function shift(base: Date, seconds: number): Date {
  return new Date(base.getTime() + seconds * MILLISECONDS_PER_SECOND);
}

function toRecords(sample: SampleSession): ReportSessionRecords {
  const startedAt = new Date(sample.startedAt);
  return {
    session: {
      sessionId: sample.sessionId,
      examId: SAMPLE_EXAM_ID,
      candidateId: sample.candidateId,
      startedAt,
      finishedAt: sample.finishedOffsetSeconds === null ? null : shift(startedAt, sample.finishedOffsetSeconds),
    },
    activities: sample.activities.map(({ offsetSeconds, detail, ...activity }) => ({
      ...activity,
      occurredAt: shift(startedAt, offsetSeconds),
      detail: detail ?? null,
    })),
    submissions: sample.submissions.map(({ offsetSeconds, ...submission }) => ({
      ...submission,
      submittedAt: shift(startedAt, offsetSeconds),
    })),
  };
}

export const SAMPLE_REPORT_RECORDS: ReportSessionRecords[] = [
  DIAGNOSED_SESSION,
  DELEGATED_SESSION,
  IN_PROGRESS_SESSION,
].map(toRecords);
