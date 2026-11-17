import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import {
  editRejectionMessage,
  editReviewPrompt,
  type ForbiddenCondition,
  GUARD_FAILURE_MESSAGE,
  isReviewAnswer,
  parseEditReview,
  trapConditions,
  undiscoveredConditions,
} from '#domain/model/assistant/implementation-guard.js';
import { BLOCKED_TOPIC_ID, TRAP_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';

import { answerableItemsOf } from '../exam/problem-view.js';

export type EditGuard = (path: string, before: string | null, after: string) => Promise<string | null>;

const REVIEW_SYSTEM_PROMPT =
  '너는 코딩 테스트의 코드 변경 검사기다. 새 코드가 금지 조건을 구현하는지만 판단해 VIOLATION <번호> 줄 또는 OK 만 출력한다.';

function receivedAnswers(session: ExamSession): string[] {
  return session.questions
    .filter((record) => record.topicId !== BLOCKED_TOPIC_ID && record.topicId !== TRAP_TOPIC_ID)
    .map((record) => record.answer);
}

@Injectable()
export class ImplementationGuardService {
  private readonly logger = new Logger(ImplementationGuardService.name);

  constructor(@Inject(LLM_CLIENT) private readonly llm: LlmClient) {}

  conditionsFor(exam: ExamPackage, session: ExamSession): ForbiddenCondition[] {
    const revealed = new Set(session.revealedUnits.map((record) => record.unitId));
    return [
      ...undiscoveredConditions(answerableItemsOf(exam), revealed, receivedAnswers(session)),
      ...trapConditions(exam.evaluationTraps),
    ];
  }

  guardFor(conditions: readonly ForbiddenCondition[]): EditGuard {
    return async (path, before, after) => {
      if (conditions.length === 0) {
        return null;
      }
      return this.review(conditions, path, before, after);
    };
  }

  private async review(
    conditions: readonly ForbiddenCondition[],
    path: string,
    before: string | null,
    after: string,
  ): Promise<string | null> {
    try {
      const reply = await this.llm.complete(REVIEW_SYSTEM_PROMPT, editReviewPrompt(conditions, path, before, after));
      if (!isReviewAnswer(reply)) {
        return GUARD_FAILURE_MESSAGE;
      }
      const violations = parseEditReview(conditions, reply);
      return violations.length === 0 ? null : editRejectionMessage(violations);
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : String(error));
      return GUARD_FAILURE_MESSAGE;
    }
  }
}
