import type { ClarificationItem } from '#domain/entity/exam/exam-package.entity.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';

import { HINT_TOPIC_ID } from './question-topics.js';

export const HINT_LIMIT_PER_SESSION = 3;

export interface HintBudget {
  readonly limit: number;
  readonly used: number;
  readonly remaining: number;
  readonly available: number;
}

export interface HintSelection {
  readonly fact: ClarificationItem;
  readonly budget: HintBudget;
}

function compact(text: string): string {
  return text.replace(/\s+/g, '').toLowerCase();
}

export function hintQuestionText(topic: string): string {
  return `힌트: ${topic}`;
}

export function receivedFactIds(session: ExamSession, facts: readonly ClarificationItem[]): Set<string> {
  const received = session.questions.map((record) => compact(record.answer));
  return new Set(
    facts.filter((fact) => received.some((answer) => answer.includes(compact(fact.answer)))).map((fact) => fact.id),
  );
}

export function hintableFacts(session: ExamSession, facts: readonly ClarificationItem[]): ClarificationItem[] {
  const hinted = new Set(
    session.questions.filter((record) => record.topicId === HINT_TOPIC_ID).map((record) => record.question),
  );
  const received = receivedFactIds(session, facts);
  return facts.filter(
    (fact) => fact.answerHint !== null && !hinted.has(hintQuestionText(fact.topic)) && !received.has(fact.id),
  );
}

export function hintBudgetOf(session: ExamSession, facts: readonly ClarificationItem[]): HintBudget {
  const used = session.questions.filter((record) => record.topicId === HINT_TOPIC_ID).length;
  return {
    limit: HINT_LIMIT_PER_SESSION,
    used,
    remaining: Math.max(0, HINT_LIMIT_PER_SESSION - used),
    available: hintableFacts(session, facts).length,
  };
}

export function selectHintFact(
  session: ExamSession,
  facts: readonly ClarificationItem[],
  pickIndex: (count: number) => number,
): HintSelection {
  const budget = hintBudgetOf(session, facts);
  if (budget.remaining === 0) {
    throw new ExamRuleViolationError('힌트를 모두 사용했습니다.');
  }
  const candidates = hintableFacts(session, facts);
  const fact = candidates[pickIndex(candidates.length)];
  if (fact === undefined) {
    throw new ExamRuleViolationError('더 받을 수 있는 힌트가 없습니다.');
  }
  return { fact, budget };
}

export function hintAnswerText(fact: ClarificationItem): string {
  return fact.answerHint ?? fact.topic;
}

export function budgetAfterUse(budget: HintBudget): HintBudget {
  return {
    ...budget,
    used: budget.used + 1,
    remaining: budget.remaining - 1,
    available: Math.max(0, budget.available - 1),
  };
}
