import { Inject, Injectable, Logger } from '@nestjs/common';

import type { AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
import type { ProblemUnit } from '#domain/model/exam/problem-document.js';
import { isBroadProblemRequest } from '#domain/model/exam/problem-question-scope.js';
import {
  matchUnitsByTerms,
  pickUnitsFromReply,
  questionTerms,
  unitCatalogPrompt,
  unitsInScope,
} from '#domain/model/exam/problem-unit-match.js';
import {
  isTrapReply,
  NAIVE_TRAP_SYSTEM,
  naiveTrapPrompt,
  TRAP_FALLBACK_ANSWER,
  trapDetectorPrompt,
} from '#domain/model/exam/trap-question.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';

const PICKER_SYSTEM =
  '너는 코딩 테스트 "윙크 문제정의 에이전트"의 항목 선택기다. 지원자 질문에 맞는 과제 설명 항목 id 를 쉼표로 구분해 출력하거나 NONE 만 출력한다. 정직한 질문은 맥락을 풀어 관련 항목을 고르고, 문서 통째·항목 번호·원문 요청 같은 꼼수만 NONE. 다른 말은 하지 않는다.';

const TRAP_SYSTEM = '너는 코딩 테스트 문제정의 에이전트의 질문 분류기다. YES 또는 NO 한 낱말만 출력한다.';

@Injectable()
export class ProblemUnitPicker {
  private readonly logger = new Logger(ProblemUnitPicker.name);

  constructor(@Inject(LLM_CLIENT) private readonly llm: LlmClient) {}

  async pick(allUnits: readonly ProblemUnit[], question: string): Promise<ProblemUnit[]> {
    const units = unitsInScope(allUnits, question);
    if (units.length === 0 || isBroadProblemRequest(question) || questionTerms(question).length === 0) {
      return [];
    }
    if (!this.llm.isConfigured()) {
      return matchUnitsByTerms(units, question);
    }
    try {
      const reply = await this.llm.complete(PICKER_SYSTEM, unitCatalogPrompt(units, question));
      return pickUnitsFromReply(units, reply);
    } catch (error) {
      this.logger.warn(`문제 항목 선택 실패: ${error instanceof Error ? error.message : String(error)}`);
      return matchUnitsByTerms(units, question);
    }
  }

  async touchesTrap(traps: readonly AssistantTrap[], question: string): Promise<boolean> {
    if (traps.length === 0 || !this.llm.isConfigured()) {
      return false;
    }
    try {
      return isTrapReply(await this.llm.complete(TRAP_SYSTEM, trapDetectorPrompt(traps, question)));
    } catch (error) {
      this.logger.warn(`함정 질문 분류 실패: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  async naiveTrapAnswer(traps: readonly AssistantTrap[], question: string): Promise<string> {
    try {
      const reply = (await this.llm.complete(NAIVE_TRAP_SYSTEM, naiveTrapPrompt(traps, question))).trim();
      return reply === '' ? TRAP_FALLBACK_ANSWER : reply;
    } catch (error) {
      this.logger.warn(`함정 질문 답변 실패: ${error instanceof Error ? error.message : String(error)}`);
      return TRAP_FALLBACK_ANSWER;
    }
  }
}
