import { randomInt } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';

import {
  budgetAfterUse,
  hintAnswerText,
  hintQuestionText,
  selectHintFact,
  type HintBudget,
} from '#domain/model/exam/problem-hints.js';
import { HINT_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import { assertSessionOpen } from '#domain/model/exam/session-rules.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { nowIso, requireSessionContext } from './session-access.js';

export interface HintResult {
  readonly answer: string;
  readonly revealedUnitIds: readonly string[];
  readonly hints: HintBudget;
}

@Injectable()
export class ProblemHintService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
  ) {}

  async use(sessionId: string): Promise<HintResult> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    const { fact, budget } = selectHintFact(session, exam.stageOne.facts, (count) => randomInt(Math.max(1, count)));
    const answer = hintAnswerText(fact);
    await this.sessions.addQuestion(sessionId, {
      question: hintQuestionText(fact.topic),
      topicId: HINT_TOPIC_ID,
      answer,
      askedAt: nowIso(),
    });
    return { answer, revealedUnitIds: [], hints: budgetAfterUse(budget) };
  }
}
