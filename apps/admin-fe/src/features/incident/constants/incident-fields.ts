import type { IncidentListField, IncidentStatus, IncidentTextField } from '@/features/incident/types/incident';

export const TITLE_MAX = 200;
export const TEXT_MAX = 4000;
export const LIST_ITEM_MAX = 500;
export const COMMENT_MAX = 1000;
export const NAME_MAX = 200;
export const USED_BY_WARNING = 2;

export interface TextFieldSpec {
  readonly key: IncidentTextField;
  readonly label: string;
  readonly hint: string;
  readonly example: string;
}

export interface ListFieldSpec {
  readonly key: IncidentListField;
  readonly label: string;
  readonly maxItems: number;
  readonly hint: string;
  readonly example: string;
}

export const TEXT_FIELDS: readonly TextFieldSpec[] = [
  {
    key: 'symptom',
    label: '증상',
    hint: '겉으로 보인 증상',
    example:
      '이벤트가 열린 직후 몇 분 동안 상품 목록 API가 수 초까지 느려지고, DB CPU가 한계에 닿았다가 저절로 내려간다.',
  },
  {
    key: 'naive_fix',
    label: '흔한 처방 (틀린)',
    hint: '흔히 하지만 틀린 처방 — 과제의 함정이 됩니다',
    example: 'DB 커넥션 풀과 DB 사양을 늘린다',
  },
  {
    key: 'root_cause',
    label: '진짜 원인',
    hint: '실제 원인',
    example: '인기 상품 캐시 항목들이 같은 시각에 같은 만료 시간으로 채워져, 만료 순간 요청이 한꺼번에 DB로 몰렸다',
  },
  {
    key: 'why_naive_fails',
    label: '흔한 처방이 안 통하는 이유',
    hint: '흔한 처방이 왜 안 통하는지',
    example: '몰리는 요청이 풀 크기보다 훨씬 커서 풀을 늘려도 대기열만 길어진다',
  },
  {
    key: 'key_insight',
    label: '결정적 단서',
    hint: '원인을 알아채는 결정적 단서',
    example: '느려지는 시각이 캐시를 채운 시각에서 정확히 만료 시간만큼 뒤에 반복된다',
  },
  {
    key: 'deep_structure',
    label: '원리 (한 문장)',
    hint: '서비스가 바뀌어도 유지되는 원리',
    example:
      '같은 시각에 같은 수명으로 만든 자원이 한꺼번에 사라지면, 다시 만드는 요청이 동시에 몰려 아래 계층을 넘친다',
  },
];

export const LIST_FIELDS: readonly ListFieldSpec[] = [
  {
    key: 'surface',
    label: '겉모습 후보',
    maxItems: 20,
    hint: '원리는 같고 겉모습만 다른 상황',
    example: '상품 목록 캐시\n쿠폰 잔여 수량 조회',
  },
  { key: 'tech', label: '관련 기술', maxItems: 20, hint: '관련 기술', example: 'Redis\nMySQL' },
  {
    key: 'hypotheses',
    label: '기각할 가설',
    maxItems: 20,
    hint: '지원자가 세웠다가 자료로 기각해야 할 그럴듯한 가설',
    example: 'DB 인덱스가 빠졌다',
  },
  {
    key: 'accepted_fixes',
    label: '정답으로 인정할 조치',
    maxItems: 20,
    hint: '형식: [복구 | 재발 방지 | 진단] 조치 — 조건: … — 함정: …',
    example:
      '[재발 방지] 만료 시간에 무작위 편차를 준다 — 조건: 같은 시각에 채워지는 항목 — 함정: 만료 시간만 길게 바꿈',
  },
  {
    key: 'avoid_terms',
    label: '과제에 나오면 안 되는 이름',
    maxItems: 40,
    hint: '회사·제품·사건 이름',
    example: '가상테크',
  },
  {
    key: 'hidden_terms',
    label: '원인을 바로 알려 주는 용어',
    maxItems: 40,
    hint: '지원자에게 보이는 곳(제목·상황)에 쓰지 않을 기술 용어',
    example: 'thundering herd',
  },
  {
    key: 'source_literals',
    label: '원래 로그 문구·지표 값',
    maxItems: 40,
    hint: '베끼기 검사에만 쓰고 LLM 에 보내지 않습니다. 꼭 필요한 주소·문구는 여기에만',
    example: 'Too many connections',
  },
];

export const INCIDENT_STATUSES: readonly IncidentStatus[] = ['pending', 'shared', 'rejected', 'retired'];

export const INCIDENT_STATUS_LABEL: Readonly<Record<IncidentStatus, string>> = {
  pending: '검토 대기',
  shared: '공유됨',
  rejected: '반려됨',
  retired: '보관됨',
};

export const INCIDENT_ERROR_HINT: Readonly<Record<string, string>> = {
  incident_content_blocked: '연락처·주소를 빼고 다시 등록해 주세요.',
  service_unavailable: 'P1 저장소가 준비되지 않았습니다. 잠시 뒤 다시 시도해 주세요.',
  incident_not_pending: '이미 결정됐거나 보관된 사례입니다. 지금 상태를 다시 불러왔습니다.',
};
