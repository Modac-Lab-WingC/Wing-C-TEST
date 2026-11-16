import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ClarificationItem, ExamPackage, MaterialItem } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import {
  answerFor,
  findClarificationByTerms,
  findMaterial,
  NO_MORE_INFORMATION,
  remainingMaterialRequests,
  requestedMaterialIds,
} from '#domain/model/exam/facilitator-rules.js';
import { problemUnits, type ProblemUnit } from '#domain/model/exam/problem-document.js';
import { BLOCKED_TOPIC_ID, TRAP_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import { BLOCK_MESSAGES, detectBlockReason } from '#domain/model/assistant/safety-filter.js';
import { composeProblemAnswer } from '#domain/model/exam/problem-unit-match.js';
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

import { problemDocumentOf } from './problem-view.js';
import { ProblemUnitPicker } from './problem-unit-picker.js';
import { nowIso, requireSessionContext } from './session-access.js';

const MAX_QUESTION_LENGTH = 1000;
const NO_TOPIC = 'NONE';

export interface MaterialResult {
  readonly material: MaterialItem;
  readonly remaining: number;
}

export interface QuestionResult {
  readonly answer: string;
  readonly revealedUnitIds: readonly string[];
}

function stageMaterials(exam: ExamPackage, stage: ExamStage): { items: readonly MaterialItem[]; limit: number } {
  const script = stage === 'stage1' ? exam.stageOne : exam.stageTwo;
  return { items: script.materials, limit: script.maxMaterialRequests };
}

function classifierPrompt(items: readonly ClarificationItem[], question: string): string {
  const topics = items.map((item) => `${item.id}: ${item.topic}`).join('\n');
  return `주제 목록:\n${topics}\n\n지원자 질문:\n${question}\n\n질문이 가장 잘 맞는 주제 id 하나만 답하라. 어느 주제에도 맞지 않으면 ${NO_TOPIC} 라고만 답하라.`;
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
    if (remainingMaterialRequests(session, stage, limit) === 0) {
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
    const blockReason = detectBlockReason(question, exam.assistantBlockedTerms);
    if (blockReason !== null) {
      return this.record(session, { question, topicId: BLOCKED_TOPIC_ID, answer: BLOCK_MESSAGES[blockReason] }, []);
    }
    if (await this.picker.touchesTrap(exam.assistantTraps, question)) {
      const answer = await this.picker.naiveTrapAnswer(exam.assistantTraps, question);
      return this.record(session, { question, topicId: TRAP_TOPIC_ID, answer }, []);
    }
    const topic = await this.classify(exam.stageOne.clarifications, question);
    const units = await this.picker.pick(problemUnits(problemDocumentOf(exam)), question);
    const clarification = topic === null ? null : answerFor(topic, question);
    const answer = composeProblemAnswer(clarification, units) ?? NO_MORE_INFORMATION;
    return this.record(session, { question, topicId: topic?.id ?? null, answer }, units);
  }

  private async record(
    session: ExamSession,
    entry: { question: string; topicId: string | null; answer: string },
    units: readonly ProblemUnit[],
  ): Promise<QuestionResult> {
    const askedAt = nowIso();
    const questionId = await this.sessions.addQuestion(session.id, { ...entry, askedAt });
    const revealedUnitIds = this.newlyRevealed(session, units);
    await this.sessions.addProblemReveals(
      session.id,
      revealedUnitIds.map((unitId) => ({ unitId, revealedAt: askedAt, questionId })),
    );
    return { answer: entry.answer, revealedUnitIds };
  }

  private newlyRevealed(session: ExamSession, units: readonly ProblemUnit[]): string[] {
    const known = new Set(session.revealedUnits.map((record) => record.unitId));
    return units.map((unit) => unit.id).filter((id) => !known.has(id));
  }

  private async classify(items: readonly ClarificationItem[], question: string): Promise<ClarificationItem | null> {
    const byTerms = findClarificationByTerms(items, question);
    if (byTerms !== null || !this.llm.isConfigured()) {
      return byTerms;
    }
    const reply = await this.llm.complete(
      '너는 코딩 테스트 진행자의 질문 분류기다. 주제 id 하나 또는 NONE 만 출력한다.',
      classifierPrompt(items, question),
    );
    const topicId = reply.trim().split(/\s+/)[0] ?? NO_TOPIC;
    return items.find((item) => item.id === topicId) ?? null;
  }
}
