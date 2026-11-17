import type { ClarificationItem, StageOneScript } from '#domain/entity/exam/exam-package.entity.js';

import { NO_MORE_INFORMATION } from './facilitator-rules.js';
import { ENVIRONMENT_SECTION, type ProblemDocument } from './problem-document.js';

export const ASK_ONE_AT_A_TIME = '한 가지씩 물어봐 주세요.';
export const NO_MATCH = 'NONE';
const ENVIRONMENT_TOPIC = '테스트 시작 상태(입력 환경)';
const ENVIRONMENT_HINT = '테스트가 시작하는 상태가 정해져 있어요.';

const DEFAULT_RULE = [
  '질문이 실제로 묻는 항목에만 답한다.',
  '질문이 어떤 항목의 구체 조건(ask_when, 없으면 match_terms 를 예시 표현으로)에 해당하면 그 항목의 answer 를, 구체 조건에는 해당하지 않고 주제(topic)만 맞으면 answer_hint 를 준다.',
  "질문이 두 항목 이상을 함께 물으면 구체 조건에 해당하는 항목의 answer 를 모두 주고, 어느 항목의 구체 조건에도 해당하지 않으면 '한 가지씩 물어봐 주세요'라고 한다.",
  '어느 항목에도 해당하지 않으면 추가로 줄 정보가 없다고 한다.',
].join(' ');

export interface FacilitatorMatch {
  readonly answerIds: readonly string[];
  readonly topicIds: readonly string[];
}

export interface FacilitatorAnswer {
  readonly answer: string;
  readonly topicId: string | null;
  readonly revealedIds: readonly string[];
}

export const EMPTY_MATCH: FacilitatorMatch = { answerIds: [], topicIds: [] };

export function facilitatorItems(script: StageOneScript): ClarificationItem[] {
  return [...script.facts, ...script.clarifications];
}

function sectionTopic(section: string): string {
  return section === ENVIRONMENT_SECTION ? ENVIRONMENT_TOPIC : section;
}

function sectionHint(section: string): string {
  return section === ENVIRONMENT_SECTION ? ENVIRONMENT_HINT : `${section}에 정해진 내용이 있어요.`;
}

export function lockedReadmeItems(document: ProblemDocument): ClarificationItem[] {
  return document.discoverable.flatMap((section) =>
    section.units.map((unit) => {
      const plain = unit.markdown.replace(/^[-*+]\s+/, '');
      return {
        id: unit.id,
        topic: sectionTopic(section.title),
        matchTerms: [],
        answer: plain,
        answerHint: sectionHint(section.title),
        askWhen: `다음 내용을 구체적으로 물을 때: ${plain}`,
      };
    }),
  );
}

export function referenceableItemIds(script: StageOneScript, document: ProblemDocument): string[] {
  return [...new Set([...facilitatorItems(script).map((item) => item.id), ...document.hiddenLabels])];
}

export function answerRuleOf(script: StageOneScript): string {
  return script.answerRule.trim() === '' ? DEFAULT_RULE : script.answerRule;
}

function itemLine(item: ClarificationItem): string {
  const condition =
    item.askWhen ?? (item.matchTerms.length > 0 ? `예시 표현: ${item.matchTerms.join(', ')}` : item.topic);
  return `${item.id} | 주제: ${item.topic} | 구체 조건: ${condition}`;
}

export function matcherPrompt(items: readonly ClarificationItem[], rule: string, question: string): string {
  return [
    `답변 규칙:\n${rule}`,
    `항목 목록:\n${items.map(itemLine).join('\n')}`,
    `지원자 질문:\n${question}`,
    [
      '질문이 구체 조건에 해당하는 항목은 한 줄에 하나씩 `ANSWER <id>` 로 쓴다.',
      '구체 조건에는 해당하지 않고 주제만 맞는 항목은 `TOPIC <id>` 로 쓴다. 질문이 막연해서 여러 항목의 주제에 걸치면 걸치는 항목을 모두 `TOPIC <id>` 로 쓴다.',
      `어느 항목에도 해당하지 않으면 ${NO_MATCH} 한 줄만 쓴다. 다른 말은 쓰지 않는다.`,
    ].join(' '),
  ].join('\n\n');
}

function idsAfter(reply: string, label: string, known: ReadonlySet<string>): string[] {
  const pattern = new RegExp(`${label}\\s+([\\w-]+)`, 'gi');
  const ids = [...reply.matchAll(pattern)].map((match) => match[1] ?? '').filter((id) => known.has(id));
  return [...new Set(ids)];
}

export function parseMatcherReply(items: readonly ClarificationItem[], reply: string): FacilitatorMatch {
  const known = new Set(items.map((item) => item.id));
  const answerIds = idsAfter(reply, 'ANSWER', known);
  const topicIds = idsAfter(reply, 'TOPIC', known).filter((id) => !answerIds.includes(id));
  return { answerIds, topicIds };
}

export function matchByTerms(items: readonly ClarificationItem[], question: string): FacilitatorMatch {
  const normalized = question.toLowerCase();
  const answerIds = items
    .filter((item) => item.matchTerms.some((term) => term !== '' && normalized.includes(term.toLowerCase())))
    .map((item) => item.id);
  return { answerIds, topicIds: [] };
}

function byIds(items: readonly ClarificationItem[], ids: readonly string[]): ClarificationItem[] {
  return ids.flatMap((id) => items.filter((item) => item.id === id));
}

export function composeFacilitatorAnswer(
  items: readonly ClarificationItem[],
  match: FacilitatorMatch,
): FacilitatorAnswer {
  const answered = byIds(items, match.answerIds);
  if (answered.length > 0) {
    return {
      answer: answered.map((item) => item.answer).join('\n\n'),
      topicId: answered[0]?.id ?? null,
      revealedIds: answered.map((item) => item.id),
    };
  }
  const topics = byIds(items, match.topicIds);
  const [only] = topics;
  if (topics.length === 1 && only !== undefined) {
    return { answer: only.answerHint ?? only.answer, topicId: only.id, revealedIds: [] };
  }
  if (topics.length > 1) {
    return { answer: ASK_ONE_AT_A_TIME, topicId: null, revealedIds: [] };
  }
  return { answer: NO_MORE_INFORMATION, topicId: null, revealedIds: [] };
}
