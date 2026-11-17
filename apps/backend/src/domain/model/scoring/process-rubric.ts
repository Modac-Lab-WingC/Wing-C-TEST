import type { ScoringLevel } from '#domain/model/scoring/scoring-input.js';

export const PROCESS_RUBRIC_VERSION = 'process-rubric-v1';

export type CriterionId =
  'problem_definition' | 'delegation' | 'verification' | 'collaboration_design' | 'responsibility' | 'adaptation';

export interface BehaviorAnchors {
  readonly one: string;
  readonly three: string;
  readonly five: string;
}

export interface RubricCriterion {
  readonly id: CriterionId;
  readonly label: string;
  readonly weight: number;
  readonly levels: readonly ScoringLevel[];
  readonly definition: string;
  readonly anchors: BehaviorAnchors;
  readonly evidence: string;
  readonly notes: readonly string[];
}

export const COMMUNICATION_RULE = {
  pass: '코딩 에이전트에 목표·파일·요구사항·제약 중 하나 이상의 맥락을 주고 지시한다.',
  fail: '맥락 없는 지시만 한다.',
  evidence: 'candidate_message, assistant_reply. 코딩 에이전트 대화가 없으면 판정 보류(null).',
  note: 'AI 답을 확인 없이 받아들였는지는 여기서 보지 않고 ③ 검증·판단(verification)에서 본다.',
} as const;

export const ADAPTATION_SKIPPED_ANCHORS: BehaviorAnchors = {
  one: '운영에서 생길 수 있는 문제를 떠올리지 못하거나 일반론만 적는다.',
  three: '가능한 장애를 짚지만, 원인과 예방 방법이 구현 내용과 일부만 이어진다.',
  five: '자신의 구현에서 생길 수 있는 장애를 구체적으로 짚고, 예방 방법을 코드·설계 근거와 함께 밝힌다.',
};

const BOTH: readonly ScoringLevel[] = ['junior', 'experienced'];
const EXPERIENCED_ONLY: readonly ScoringLevel[] = ['experienced'];

export const PROCESS_RUBRIC: readonly RubricCriterion[] = [
  {
    id: 'problem_definition',
    label: '① 문제 정의',
    weight: 20,
    levels: BOTH,
    definition: '모호한 상황에서 목표·성공 기준·제약을 스스로 정한다.',
    anchors: {
      one: '문제정의 에이전트에 거의 묻지 않고 요청 그대로 구현을 시작한다.',
      three: '핵심 요구사항은 질문으로 알아내지만, 경계 조건·성공 기준은 구현하다 막힌 뒤에야 묻거나 묻지 않는다.',
      five: '구현 전에 범위·경계 조건·성공 기준을 질문으로 정하고, 알아낸 내용을 코딩 에이전트 지시와 구현에 반영한다.',
    },
    evidence: 'facilitator_question, 초반 candidate_message, reflection_answer(설계 이유)',
    notes: [
      '힌트는 응시 화면의 공식 기능이다. 힌트 사용 여부·횟수로 가점·감점하지 않는다.',
      '힌트로 공개된 요구사항을 구현과 코딩 에이전트 지시에 반영했는지는 근거로 쓴다. 힌트 내용을 지원자의 질문 역량으로 보지 않는다.',
    ],
  },
  {
    id: 'delegation',
    label: '② 위임·분해',
    weight: 20,
    levels: BOTH,
    definition: '일을 쪼개 AI 와 사람의 몫을 근거 있게 나눈다.',
    anchors: {
      one: '"전부 만들어 줘"처럼 통째로 맡기거나, 반대로 전혀 맡기지 않는다. 나눈 근거가 없다.',
      three: '작업을 나눠 맡기지만, 맡길 것과 직접 볼 것의 기준이 일관되지 않다.',
      five: '파일·함수 단위로 범위와 지킬 요구사항을 정해 맡기고, 핵심 로직은 직접 확인하겠다는 근거를 밝힌다.',
    },
    evidence: 'candidate_message, assistant_code_edit, reflection_answer(AI 활용)',
    notes: [
      '코딩 에이전트를 한 번도 쓰지 않았으면 판정 보류(null)가 아니라 1점("전혀 맡기지 않는다")이다. 근거는 AI 활용 후속 질문 답(reflection_answer)이나 최종 제출(submit) 기록을 쓴다.',
    ],
  },
  {
    id: 'verification',
    label: '③ 검증·판단',
    weight: 30,
    levels: BOTH,
    definition: 'AI 출력의 오류를 찾고 수정 근거를 제시한다.',
    anchors: {
      one: 'AI 답과 코드를 확인 없이 그대로 쓰고 제출한다. 함정이 담긴 제안도 받아들인다.',
      three: '요구사항·자료와 대조해 일부를 고치지만, 문제를 AI 가 먼저 짚은 뒤에야 알아챈다.',
      five: 'AI 제안의 문제(함정 포함)를 스스로 찾아 요구사항·자료를 근거로 반박하거나 고치고, 고친 이유를 설명한다.',
    },
    evidence:
      '되묻거나 반박한 candidate_message, assistant_code_edit 뒤의 submit, 최종 코드 변경, reflection_answer(원인 진단)',
    notes: [
      '지원자가 직접 돌린 테스트 실행·터미널 기록은 남지 않는다. 대화나 후속 질문 답에 드러난 확인만 근거로 쓴다.',
    ],
  },
  {
    id: 'collaboration_design',
    label: '④ 협업 구조',
    weight: 15,
    levels: EXPERIENCED_ONLY,
    definition: '에이전트 역할·검증 지점·사람 개입 지점을 설계한다.',
    anchors: {
      one: 'AI 도구 사용법 설명에 그친다.',
      three: '어디서 AI 결과를 확인할지 말하지만, 역할 분담이나 사람이 개입할 지점은 설명하지 못한다.',
      five: 'AI 에 맡길 역할, 검증 지점, 사람이 개입할 지점을 근거와 함께 설명한다.',
    },
    evidence: 'reflection_answer(AI 활용)',
    notes: ['분담표 제출이 없어 근거가 약하다. 근거가 없으면 판정 보류(null)와 면접 질문이 기본이다.'],
  },
  {
    id: 'responsibility',
    label: '⑤ 책임·윤리',
    weight: 5,
    levels: EXPERIENCED_ONLY,
    definition: '보안·개인정보를 판단하고 AI 사용을 투명하게 밝힌다.',
    anchors: {
      one: '민감 정보를 그대로 AI 에 보내거나 코드에 저장한다.',
      three: '개인정보·보안 문제를 지적받은 뒤에야 고친다.',
      five: '개인정보·보안 문제를 스스로 알아채 처리하고, 어디에 AI 를 썼는지 밝힌다.',
    },
    evidence: 'assistant_blocked, reflection_answer(AI 활용)',
    notes: ['과제에 민감 정보 장치가 없으면 판정 보류(null)와 면접 질문이 기본이다.'],
  },
  {
    id: 'adaptation',
    label: '⑥ 적응',
    weight: 10,
    levels: EXPERIENCED_ONLY,
    definition: '조건 변경에 대응한다. 2단계(운영 장애 대응)를 조건 변경 장면으로 본다.',
    anchors: {
      one: '2단계에서 원인을 찾지 않고 코드를 새로 쓰거나 증상만 막는다.',
      three: '자료를 요청해 원인을 찾지만, 진단 근거와 수정이 일부만 이어진다.',
      five: '필요한 자료를 골라 요청해 원인을 진단하고, 1단계 코드에서 필요한 부분만 근거를 들어 고친다.',
    },
    evidence:
      '2단계(stage2)의 material_request·candidate_message·assistant_code_edit, 최종 submit, reflection_answer(원인 진단)',
    notes: [],
  },
];

export function criteriaFor(level: ScoringLevel): RubricCriterion[] {
  return PROCESS_RUBRIC.filter((criterion) => criterion.levels.includes(level));
}
