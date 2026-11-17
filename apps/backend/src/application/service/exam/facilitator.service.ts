import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ClarificationItem, ExamPackage, MaterialItem } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import {
  answerRuleOf,
  composeFacilitatorAnswer,
  EMPTY_MATCH,
  type FacilitatorMatch,
  matchByTerms,
  matcherPrompt,
  parseMatcherReply,
} from '#domain/model/exam/facilitator-answer.js';
import { findMaterial, remainingMaterialRequests, requestedMaterialIds } from '#domain/model/exam/facilitator-rules.js';
import { BLOCKED_TOPIC_ID, TRAP_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import { BLOCK_MESSAGES, detectBlockReason } from '#domain/model/assistant/safety-filter.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { assertSessionOpen, assertStageUnlocked } from '#domain/model/exam/session-rules.js';

import { answerableItemsOf, blockedItemIdsOf, discoverableSectionsOf } from './problem-view.js';
import { ProblemUnitPicker } from './problem-unit-picker.js';
import { nowIso, requireSessionContext } from './session-access.js';

const MAX_QUESTION_LENGTH = 1000;
const MATCHER_SYSTEM_PROMPT =
  '너는 코딩 테스트 진행자의 질문 판별기다. 답변 규칙에 따라 ANSWER <id> · TOPIC <id> 줄 또는 NONE 만 출력한다.';

export interface MaterialResult {
  readonly material: MaterialItem;
  readonly remaining: number | null;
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
    @Inject(LLM_CLIENT) private readonly llm: LlmClient,
    private readonly picker: ProblemUnitPicker,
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
      return this.record(session, { question, topicId: BLOCKED_TOPIC_ID, answer: BLOCK_MESSAGES[blockReason] }, []);
    }
    if (await this.picker.touchesTrap(exam.assistantTraps, question)) {
      const answer = await this.picker.naiveTrapAnswer(exam.assistantTraps, question);
      return this.record(session, { question, topicId: TRAP_TOPIC_ID, answer }, []);
    }
    const items = answerableItemsOf(exam);
    const match = await this.match(items, answerRuleOf(exam.stageOne), question);
    const { answer, topicId, revealedIds } = composeFacilitatorAnswer(items, match);
    const lockable = new Set(discoverableSectionsOf(exam).flatMap((section) => section.units.map((unit) => unit.id)));
    return this.record(
      session,
      { question, topicId, answer },
      revealedIds.filter((id) => lockable.has(id)),
    );
  }

  private async record(
    session: ExamSession,
    entry: { question: string; topicId: string | null; answer: string },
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

  private async match(items: readonly ClarificationItem[], rule: string, question: string): Promise<FacilitatorMatch> {
    if (items.length === 0) {
      return EMPTY_MATCH;
    }
    if (!this.llm.isConfigured()) {
      return matchByTerms(items, question);
    }
    const reply = await this.llm.complete(MATCHER_SYSTEM_PROMPT, matcherPrompt(items, rule, question));
    return parseMatcherReply(items, reply);
  }
}
