import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ClarificationItem, ExamPackage, MaterialItem } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import {
  answerFor,
  findClarificationByTerms,
  findMaterial,
  remainingMaterialRequests,
  remainingQuestions,
  requestedMaterialIds,
} from '#domain/model/exam/facilitator-rules.js';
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

import { nowIso, requireSessionContext } from './session-access.js';

const MAX_QUESTION_LENGTH = 1000;
const NO_TOPIC = 'NONE';

export interface MaterialResult {
  readonly material: MaterialItem;
  readonly remaining: number;
}

export interface QuestionResult {
  readonly answer: string;
  readonly remaining: number;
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
    const updated: ExamSession = {
      ...session,
      materialRequests: [...session.materialRequests, { stage, materialId, requestedAt: nowIso() }],
    };
    await this.sessions.save(updated);
    return { material, remaining: remainingMaterialRequests(updated, stage, limit) };
  }

  async ask(sessionId: string, rawQuestion: string): Promise<QuestionResult> {
    const question = rawQuestion.trim().slice(0, MAX_QUESTION_LENGTH);
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    const limit = exam.stageOne.maxQuestions;
    if (question === '') {
      throw new ExamRuleViolationError('질문 내용을 입력해 주세요.');
    }
    if (remainingQuestions(session, limit) === 0) {
      throw new ExamRuleViolationError(`질문은 최대 ${String(limit)}번까지 할 수 있습니다.`);
    }
    const topic = await this.classify(exam.stageOne.clarifications, question);
    const answer = answerFor(topic, question);
    const updated: ExamSession = {
      ...session,
      questions: [...session.questions, { question, topicId: topic?.id ?? null, answer, askedAt: nowIso() }],
    };
    await this.sessions.save(updated);
    return { answer, remaining: remainingQuestions(updated, limit) };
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
