import { Inject, Injectable } from '@nestjs/common';

import {
  budgetAfterUse,
  hintAnswerText,
  hintQuestionText,
  selectHintUnit,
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

import { problemDocumentOf } from './problem-view.js';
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

  async use(sessionId: string, sectionTitle: string): Promise<HintResult> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    const { section, unit, budget } = selectHintUnit(session, problemDocumentOf(exam).discoverable, sectionTitle);
    const answer = hintAnswerText(unit);
    const askedAt = nowIso();
    const questionId = await this.sessions.addQuestion(sessionId, {
      question: hintQuestionText(section.title),
      topicId: HINT_TOPIC_ID,
      answer,
      askedAt,
    });
    await this.sessions.addProblemReveals(sessionId, [{ unitId: unit.id, revealedAt: askedAt, questionId }]);
    return {
      answer,
      revealedUnitIds: [unit.id],
      hints: budgetAfterUse(budget),
    };
  }
}
