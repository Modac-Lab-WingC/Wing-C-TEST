import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ProblemUnit } from '#domain/model/exam/problem-document.js';
import { matchUnitsByTerms, pickUnitsFromReply, unitCatalogPrompt } from '#domain/model/exam/problem-unit-match.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';

const PICKER_SYSTEM =
  '너는 코딩 테스트 "윙크 문제정의 에이전트"의 항목 선택기다. 지원자 질문이 묻는 과제 설명 항목 id 를 쉼표로 구분해 최대 3개, 또는 NONE 만 출력한다. 다른 말은 하지 않는다.';

@Injectable()
export class ProblemUnitPicker {
  private readonly logger = new Logger(ProblemUnitPicker.name);

  constructor(@Inject(LLM_CLIENT) private readonly llm: LlmClient) {}

  async pick(units: readonly ProblemUnit[], question: string): Promise<ProblemUnit[]> {
    if (units.length === 0) {
      return [];
    }
    const byTerms = matchUnitsByTerms(units, question);
    if (byTerms.length > 0 || !this.llm.isConfigured()) {
      return byTerms;
    }
    try {
      const reply = await this.llm.complete(PICKER_SYSTEM, unitCatalogPrompt(units, question));
      return pickUnitsFromReply(units, reply);
    } catch (error) {
      this.logger.warn(`문제 항목 선택 실패: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }
}
