import { Inject, Injectable } from '@nestjs/common';

import { SCORING_PROMPT_VERSION } from '#application/service/scoring/scoring-prompt.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import { PROCESS_RUBRIC_VERSION } from '#domain/model/scoring/process-rubric.js';
import type { ScoringCompletion } from '#domain/model/scoring/scoring-completion.js';
import type { ScoringInput } from '#domain/model/scoring/scoring-input.js';
import { scoringExpectationOf, validateScoringResult } from '#domain/model/scoring/scoring-result-validator.js';
import {
  PROCESS_SCORING_REPOSITORY,
  type ProcessScoringRepository,
} from '#domain/repository/scoring/process-scoring.repository.js';
import { SCORING_MODEL_READER, type ScoringModelReader } from '#domain/repository/scoring/scoring-model.repository.js';

@Injectable()
export class ProcessScoringRecorder {
  constructor(
    @Inject(PROCESS_SCORING_REPOSITORY) private readonly scorings: ProcessScoringRepository,
    @Inject(SCORING_MODEL_READER) private readonly models: ScoringModelReader,
  ) {}

  recordCompletion(input: ScoringInput, completion: ScoringCompletion): Promise<ProcessScoringRecord> {
    const validation = validateScoringResult(completion.rawText, scoringExpectationOf(input));
    return this.scorings.append({
      sessionId: input.sessionId,
      status: validation.result === null ? 'failed' : 'scored',
      level: input.level,
      model: completion.model,
      promptVersion: completion.promptVersion,
      rubricVersion: completion.rubricVersion,
      result: validation.result,
      errors: validation.errors,
      warnings: validation.warnings,
      rawResponse: completion.rawText,
      requestedAt: completion.requestedAt,
      durationMs: completion.durationMs,
    });
  }

  recordFailure(input: ScoringInput, reason: string, requestedAt: Date): Promise<ProcessScoringRecord> {
    return this.scorings.append({
      sessionId: input.sessionId,
      status: 'failed',
      level: input.level,
      model: this.models.modelName(),
      promptVersion: SCORING_PROMPT_VERSION,
      rubricVersion: PROCESS_RUBRIC_VERSION,
      result: null,
      errors: [reason],
      warnings: [],
      rawResponse: null,
      requestedAt,
      durationMs: Date.now() - requestedAt.getTime(),
    });
  }
}
