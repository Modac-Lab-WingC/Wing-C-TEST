import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ExamPackage, MaterialItem } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage, MatcherTrace } from '#domain/entity/exam/exam-session.entity.js';
import { answerRuleOf, composeFacilitatorAnswer } from '#domain/model/exam/facilitator-answer.js';
import { MATCHER_UNAVAILABLE_ANSWER } from '#domain/model/exam/facilitator-matcher.js';
import { findMaterial, remainingMaterialRequests, requestedMaterialIds } from '#domain/model/exam/facilitator-rules.js';
import { BLOCKED_TOPIC_ID, ERROR_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import { BLOCK_MESSAGES, detectBlockReason } from '#domain/model/assistant/safety-filter.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { assertSessionOpen, assertStageUnlocked } from '#domain/model/exam/session-rules.js';

import { BLOCKED_MATCHER_TRACE, FacilitatorQuestionMatcher } from './facilitator-question-matcher.js';
import { answerableItemsOf, blockedItemIdsOf, lockableUnitIdsOf } from './problem-view.js';
import { nowIso, requireSessionContext } from './session-access.js';

const MAX_QUESTION_LENGTH = 1000;

export interface MaterialResult {
  readonly material: MaterialItem;
  readonly remaining: number | null;
}

interface QuestionEntry {
  readonly question: string;
  readonly topicId: string | null;
  readonly answer: string;
  readonly matcher: MatcherTrace;
}

export interface QuestionResult {
  readonly answer: string;
  readonly revealedUnitIds: readonly string[];
}

function stageMaterials(exam: ExamPackage, stage: ExamStage): { items: readonly MaterialItem[]; limit: number | null } {
  const script = stage === 'stage1' ? exam.stageOne : exam.stageTwo;
  return { items: script.materials, limit: script.maxMaterialRequests };
}

@Injectable()
export class FacilitatorService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly matcher: FacilitatorQuestionMatcher,
  ) {}

  async requestMaterial(
    sessionId: string,
    materialId: string,
    requestedStage: ExamStage | null,
  ): Promise<MaterialResult> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    const stage = requestedStage ?? session.stage;
    assertStageUnlocked(session, stage, '2단계 자료는 1단계를 제출한 뒤에 요청할 수 있습니다.');
    const { items, limit } = stageMaterials(exam, stage);
    const material = findMaterial(items, materialId);
    if (material === null) {
      throw new ExamRuleViolationError('현재 단계에서 요청할 수 없는 자료입니다.');
    }
    if (requestedMaterialIds(session, stage).includes(materialId)) {
      return { material, remaining: remainingMaterialRequests(session, stage, limit) };
    }
    if (limit !== null && remainingMaterialRequests(session, stage, limit) === 0) {
      throw new ExamRuleViolationError(`자료는 최대 ${String(limit)}개까지 요청할 수 있습니다.`);
    }
    const record = { stage, materialId, requestedAt: nowIso() };
    await this.sessions.addMaterialRequest(sessionId, record);
    const updated: ExamSession = { ...session, materialRequests: [...session.materialRequests, record] };
    return { material, remaining: remainingMaterialRequests(updated, stage, limit) };
  }

  async ask(sessionId: string, rawQuestion: string): Promise<QuestionResult> {
    const question = rawQuestion.trim().slice(0, MAX_QUESTION_LENGTH);
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    if (question === '') {
      throw new ExamRuleViolationError('질문 내용을 입력해 주세요.');
    }
    const blockReason = detectBlockReason(question, exam.assistantBlockedTerms, blockedItemIdsOf(exam));
    if (blockReason !== null) {
      const answer = BLOCK_MESSAGES[blockReason];
      return this.record(session, { question, topicId: BLOCKED_TOPIC_ID, answer, matcher: BLOCKED_MATCHER_TRACE }, []);
    }
    const items = answerableItemsOf(exam);
    const outcome = await this.matcher.match(items, answerRuleOf(exam.stageOne), question);
    if (outcome.failed) {
      const answer = MATCHER_UNAVAILABLE_ANSWER;
      return this.record(session, { question, topicId: ERROR_TOPIC_ID, answer, matcher: outcome.trace }, []);
    }
    const { answer, topicId, revealedIds } = composeFacilitatorAnswer(items, outcome.match);
    const unitIds = lockableUnitIdsOf(exam, revealedIds);
    return this.record(session, { question, topicId, answer, matcher: outcome.trace }, unitIds);
  }

  private async record(
    session: ExamSession,
    entry: QuestionEntry,
    unitIds: readonly string[],
  ): Promise<QuestionResult> {
    const askedAt = nowIso();
    const questionId = await this.sessions.addQuestion(session.id, { ...entry, askedAt });
    const known = new Set(session.revealedUnits.map((record) => record.unitId));
    const revealedUnitIds = unitIds.filter((id) => !known.has(id));
    await this.sessions.addProblemReveals(
      session.id,
      revealedUnitIds.map((unitId) => ({ unitId, revealedAt: askedAt, questionId })),
    );
    return { answer: entry.answer, revealedUnitIds };
  }
}
