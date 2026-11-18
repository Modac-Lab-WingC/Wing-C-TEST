import { Injectable, Logger } from '@nestjs/common';
import { setTimeout as wait } from 'node:timers/promises';

import { ProcessScoringRecorder } from '#application/service/scoring/process-scoring-recorder.js';
import { ScoringInputCollector } from '#application/service/scoring/scoring-input-collector.js';
import { ScoringLlmRequester } from '#application/service/scoring/scoring-llm-requester.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import type { ScoringInput } from '#domain/model/scoring/scoring-input.js';
import { scoringExpectationOf, validateScoringResult } from '#domain/model/scoring/scoring-result-validator.js';

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 15_000;
const RETRYABLE_STATUS = /\((?:429|500|502|503|504)\)/u;
const RETRYABLE_ERROR_NAMES = new Set(['TimeoutError', 'AbortError']);
const NETWORK_FAILURE = 'fetch failed';

function messageOf(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

function isRetryable(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  return (
    RETRYABLE_ERROR_NAMES.has(error.name) || RETRYABLE_STATUS.test(error.message) || error.message === NETWORK_FAILURE
  );
}

@Injectable()
export class ProcessScoringService {
  private readonly logger = new Logger(ProcessScoringService.name);
  private readonly running = new Set<string>();

  constructor(
    private readonly inputs: ScoringInputCollector,
    private readonly requester: ScoringLlmRequester,
    private readonly recorder: ProcessScoringRecorder,
  ) {}

  isRunning(sessionId: string): boolean {
    return this.running.has(sessionId);
  }

  start(sessionId: string): boolean {
    if (this.running.has(sessionId)) {
      return false;
    }
    this.running.add(sessionId);
    void this.score(sessionId)
      .then((record) => {
        this.logger.log(`과정 평가 ${record.status} (version ${String(record.version)}) — ${sessionId}`);
      })
      .catch((error: unknown) => {
        this.logger.error(`과정 평가 실패 — ${sessionId}: ${messageOf(error)}`);
      })
      .finally(() => {
        this.running.delete(sessionId);
      });
    return true;
  }

  async score(sessionId: string): Promise<ProcessScoringRecord> {
    const input = await this.inputs.collect(sessionId);
    for (let attempt = 1; attempt < MAX_ATTEMPTS; attempt += 1) {
      const record = await this.attempt(input, false);
      if (record !== null) {
        return record;
      }
      this.logger.warn(`과정 평가 재시도 ${String(attempt + 1)}/${String(MAX_ATTEMPTS)} — ${sessionId}`);
      await wait(RETRY_DELAY_MS * attempt);
    }
    const final = await this.attempt(input, true);
    return final ?? this.recorder.recordFailure(input, '재시도 횟수를 넘었다', new Date());
  }

  private async attempt(input: ScoringInput, last: boolean): Promise<ProcessScoringRecord | null> {
    const requestedAt = new Date();
    try {
      const completion = await this.requester.request(input);
      const valid = validateScoringResult(completion.rawText, scoringExpectationOf(input)).result !== null;
      return valid || last ? await this.recorder.recordCompletion(input, completion) : null;
    } catch (error) {
      if (isRetryable(error) && !last) {
        this.logger.warn(`과정 평가 호출 실패 — ${input.sessionId}: ${messageOf(error)}`);
        return null;
      }
      return this.recorder.recordFailure(input, messageOf(error), requestedAt);
    }
  }
}
