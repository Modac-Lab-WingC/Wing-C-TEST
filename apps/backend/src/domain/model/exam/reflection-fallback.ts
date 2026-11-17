import type { ReflectionDraft, ReflectionMode } from '#domain/entity/exam/reflection-question.entity.js';

import { diagnosisDeliverables } from './reflection-rules.js';

export interface FallbackInput {
  readonly mode: ReflectionMode;
  readonly deliverables: readonly string[];
  readonly focusFile: string | null;
  readonly firstAiRequest: string | null;
}

const LABEL_PREFIX = /^[^:：]{1,20}[:：]\s*/;
const MAX_QUOTE_LENGTH = 60;

function asRequest(deliverable: string): string {
  const body = deliverable
    .replace(LABEL_PREFIX, '')
    .trim()
    .replace(/[.。]$/, '');
  return body.endsWith('설명') ? `${body}해 주세요.` : `${body}에 대해 설명해 주세요.`;
}

function diagnosisQuestion(deliverables: readonly string[]): string {
  const [primary, alternative] = diagnosisDeliverables(deliverables);
  if (primary === undefined) {
    return '2단계에서 받은 상황의 원인을 어떻게 진단했는지, 왜 그런 결론에 이르렀는지 설명해 주세요.';
  }
  const lead = `2단계 상황의 원인을 진단해 주세요. ${asRequest(primary)}`;
  return alternative === undefined ? lead : `${lead} (1단계 구현에서 이미 막았다면 그 근거를 대신 적어도 됩니다.)`;
}

const PREVENTION_QUESTION =
  '위 2단계 상황은 1단계 구현 방식에 따라 운영 환경에서 생길 수 있는 장애입니다. 제출한 구현에서는 이 증상이 왜 생기지 않는지 설계·코드·테스트 근거를 들어 설명해 주세요.';

const STAGE_ONE_DIAGNOSIS_QUESTION =
  '제출한 1단계 구현에서 운영 중에 문제가 생길 수 있다고 본 부분이 있었다면 무엇이었는지, 왜 그렇게 판단했는지 설명해 주세요.';

function firstQuestion(input: FallbackInput): string {
  return input.mode === 'prevention' ? STAGE_ONE_DIAGNOSIS_QUESTION : diagnosisQuestion(input.deliverables);
}

function preventionDrafts(input: FallbackInput): ReflectionDraft[] {
  return input.mode === 'prevention' ? [{ position: 4, kind: 'prevention', question: PREVENTION_QUESTION }] : [];
}

function designQuestion(focusFile: string | null): string {
  const target = focusFile === null ? '' : ` \`${focusFile}\` 의 구현을 예로 들어도 좋습니다.`;
  return `최종 제출한 코드에서 가장 중요하다고 본 요구 사항 하나를 골라, 그 요구를 만족시키려고 왜 지금 방식으로 구현했는지 설명해 주세요.${target}`;
}

function quote(text: string): string {
  const single = text.replace(/\s+/g, ' ').trim();
  return single.length > MAX_QUOTE_LENGTH ? `${single.slice(0, MAX_QUOTE_LENGTH)}…` : single;
}

function aiQuestion(firstAiRequest: string | null): string {
  if (firstAiRequest === null || firstAiRequest.trim() === '') {
    return '코딩 에이전트를 거의 쓰지 않았습니다. 내 구현이 요구 사항대로 동작한다는 것을 어떻게 확인했는지 설명해 주세요.';
  }
  return `코딩 에이전트에게 "${quote(firstAiRequest)}" 라고 요청했던 때를 떠올려 보세요. 그 답을 그대로 썼는지, 고쳤는지, 버렸는지와 그 이유를 설명해 주세요.`;
}

export function buildFallbackDrafts(input: FallbackInput): ReflectionDraft[] {
  return [
    { position: 1, kind: 'diagnosis', question: firstQuestion(input) },
    { position: 2, kind: 'design', question: designQuestion(input.focusFile) },
    { position: 3, kind: 'ai_collaboration', question: aiQuestion(input.firstAiRequest) },
    ...preventionDrafts(input),
  ];
}
