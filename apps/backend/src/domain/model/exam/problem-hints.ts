import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';

import type { DiscoverableSection, ProblemUnit } from './problem-document.js';
import { HINT_TOPIC_ID } from './question-topics.js';
import { normalizeHeading } from './readme-outline.js';

export const HINT_LIMIT_PER_SESSION = 3;

export interface HintBudget {
  readonly limit: number;
  readonly used: number;
  readonly remaining: number;
}

export function hintBudgetOf(session: ExamSession): HintBudget {
  const used = session.questions.filter((record) => record.topicId === HINT_TOPIC_ID).length;
  return { limit: HINT_LIMIT_PER_SESSION, used, remaining: Math.max(0, HINT_LIMIT_PER_SESSION - used) };
}

export function findHintSection(sections: readonly DiscoverableSection[], title: string): DiscoverableSection | null {
  const target = normalizeHeading(title);
  return sections.find((section) => normalizeHeading(section.title) === target) ?? null;
}

export function nextHintUnit(section: DiscoverableSection, revealedIds: ReadonlySet<string>): ProblemUnit | null {
  return section.units.find((unit) => !revealedIds.has(unit.id)) ?? null;
}

export function hintQuestionText(sectionTitle: string): string {
  return `힌트: ${sectionTitle}`;
}

export function hintAnswerText(unit: ProblemUnit): string {
  return `**${unit.section}**\n\n${unit.markdown}`;
}

export interface HintSelection {
  readonly section: DiscoverableSection;
  readonly unit: ProblemUnit;
  readonly budget: HintBudget;
}

export function selectHintUnit(
  session: ExamSession,
  sections: readonly DiscoverableSection[],
  sectionTitle: string,
): HintSelection {
  const budget = hintBudgetOf(session);
  if (budget.remaining === 0) {
    throw new ExamRuleViolationError('힌트를 모두 사용했습니다.');
  }
  const section = findHintSection(sections, sectionTitle);
  if (section === null) {
    throw new ExamRuleViolationError('힌트를 받을 수 없는 항목입니다.');
  }
  const unit = nextHintUnit(section, new Set(session.revealedUnits.map((record) => record.unitId)));
  if (unit === null) {
    throw new ExamRuleViolationError('이 항목은 이미 모두 알아냈습니다.');
  }
  return { section, unit, budget };
}

export function budgetAfterUse(budget: HintBudget): HintBudget {
  return { ...budget, used: budget.used + 1, remaining: budget.remaining - 1 };
}
