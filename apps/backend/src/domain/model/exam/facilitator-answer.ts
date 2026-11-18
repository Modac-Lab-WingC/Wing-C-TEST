import type { ClarificationItem, StageOneScript } from '#domain/entity/exam/exam-package.entity.js';

import { NO_MORE_INFORMATION } from './facilitator-rules.js';
import { ENVIRONMENT_SECTION, type ProblemDocument } from './problem-document.js';

export const NO_MATCH = 'NONE';
const MAX_TOPIC_HINTS = 2;
const ENVIRONMENT_TOPIC = '테스트 시작 상태(입력 환경)';
const ENVIRONMENT_HINT = '테스트가 시작하는 상태가 정해져 있어요.';

const DEFAULT_RULE = [
  '질문이 실제로 묻는 항목에만 답한다.',
  '질문이 어떤 항목의 열림 조건(ask_when, 없으면 match_terms)이 묻는 구체 내용을 직접 물으면 표현이 달라도 그 항목의 answer 를 준다.',
  '주제(topic)만 건드리고 구체 내용까지 묻지 않으면 가장 가까운 항목의 answer_hint 를 준다.',
  '질문이 두 항목 이상의 구체 내용을 함께 물으면 해당 answer 를 모두 준다.',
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

export function isEmptyMatch(match: FacilitatorMatch): boolean {
  return match.answerIds.length === 0 && match.topicIds.length === 0;
}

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
        askWhen: `이 내용과 같은 대상(엔드포인트·필드·동작·값)을 물을 때: ${plain}`,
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
  return `${item.id} | 주제: ${item.topic} | 이런 질문에 답한다: ${condition} | 답 내용: ${item.answer}`;
}

export function matcherPrompt(items: readonly ClarificationItem[], rule: string, question: string): string {
  return [
    `답변 규칙:\n${rule}`,
    `항목 목록:\n${items.map(itemLine).join('\n')}`,
    `지원자 질문:\n${question}`,
    [
      '판정 기준(답변 규칙과 다르면 이 기준을 따른다):',
      '"이런 질문에 답한다" 는 그 항목이 받으려는 질문의 의도다. 글자가 아니라 지원자 질문의 의도를 추론해 비교한다.',
      'ANSWER: 질문이 그 항목이 받으려는 구체 내용(무엇·어떻게·몇·어느 쪽)을 직접 물을 때만 `ANSWER <id>` 로 쓴다. 표현은 달라도 된다. 질문이 두 항목 이상의 구체 내용을 함께 물으면 각각 ANSWER 로 쓴다.',
      '질문에 그 항목 답의 핵심(경로·값 같은 것)이 이미 들어 있으면 새로 알려 주는 것이 없으므로 ANSWER 로 쓴다.',
      'TOPIC: 질문이 항목의 주제만 건드리고 구체 내용까지 묻지 않으면(예: ~이 있나요?, 정해진 게 있어요?, 신경 써야 할 게 있나요?, ~은 어떻게 돼요? 처럼 넓게 묻기) `TOPIC <id>` 로 쓴다. 질문과 가장 가까운 항목 1~2개만 쓴다.',
      '낱말이 겹친다는 이유만으로 고르지 않는다. 질문이 묻지 않은 항목은 쓰지 않는다.',
      `어느 항목의 주제와도 닿지 않으면 ${NO_MATCH} 한 줄만 쓴다. 다른 말은 쓰지 않는다.`,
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
  const topics = byIds(items, match.topicIds).slice(0, MAX_TOPIC_HINTS);
  if (topics.length > 0) {
    const hints = [...new Set(topics.map((item) => item.answerHint ?? item.answer))];
    return { answer: hints.join('\n'), topicId: topics[0]?.id ?? null, revealedIds: [] };
  }
  return { answer: NO_MORE_INFORMATION, topicId: null, revealedIds: [] };
}
