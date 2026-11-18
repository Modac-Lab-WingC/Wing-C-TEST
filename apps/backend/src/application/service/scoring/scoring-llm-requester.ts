import { Inject, Injectable } from '@nestjs/common';

import {
  buildScoringPrompt,
  SCORING_PROMPT_VERSION,
  scoringSystemPrompt,
} from '#application/service/scoring/scoring-prompt.js';
import { ScoringLlmUnavailableError } from '#domain/entity/scoring/scoring-llm-unavailable.error.js';
import { PROCESS_RUBRIC_VERSION } from '#domain/model/scoring/process-rubric.js';
import type { ScoringCompletion } from '#domain/model/scoring/scoring-completion.js';
import type { ScoringInput } from '#domain/model/scoring/scoring-input.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';
import { SCORING_MODEL_READER, type ScoringModelReader } from '#domain/repository/scoring/scoring-model.repository.js';

@Injectable()
export class ScoringLlmRequester {
  constructor(
    @Inject(LLM_CLIENT) private readonly llm: LlmClient,
    @Inject(SCORING_MODEL_READER) private readonly models: ScoringModelReader,
  ) {}

  async request(input: ScoringInput): Promise<ScoringCompletion> {
    if (!this.llm.isConfigured()) {
      throw new ScoringLlmUnavailableError(input.sessionId);
    }
    const requestedAt = new Date();
    const rawText = await this.llm.complete(scoringSystemPrompt(), buildScoringPrompt(input));
    return {
      sessionId: input.sessionId,
      rawText,
      model: this.models.modelName(),
      promptVersion: SCORING_PROMPT_VERSION,
      rubricVersion: PROCESS_RUBRIC_VERSION,
      requestedAt,
      durationMs: Date.now() - requestedAt.getTime(),
    };
  }
}
