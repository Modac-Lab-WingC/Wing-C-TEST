import type { ClarificationItem, StageOneScript } from '#domain/entity/exam/exam-package.entity.js';

import { NO_MORE_INFORMATION } from './facilitator-rules.js';
import { ENVIRONMENT_SECTION, type ProblemDocument } from './problem-document.js';

const MAX_TOPIC_HINTS = 2;
const ENVIRONMENT_TOPIC = '테스트 시작 상태(입력 환경)';
const ENVIRONMENT_HINT = '테스트가 시작하는 상태가 정해져 있어요.';

const DEFAULT_RULE = [
  '질문이 실제로 묻는 항목에만 답한다.',
  '질문이 어떤 항목의 대상(주제·열림 조건)을 짚으면 구체 내용까지 묻지 않아도 그 항목의 answer 를 준다. 관련 항목이 여럿이면 모두 준다.',
  '대상을 짚지 않고 과제 전체를 막연히 물으면 가장 가까운 항목의 answer_hint 를 준다.',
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
