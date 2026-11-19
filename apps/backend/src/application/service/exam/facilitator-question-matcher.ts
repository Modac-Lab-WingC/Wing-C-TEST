import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ClarificationItem } from '#domain/entity/exam/exam-package.entity.js';
import type { MatcherTrace } from '#domain/entity/exam/exam-session.entity.js';
import { EMPTY_MATCH, type FacilitatorMatch, matchByTerms } from '#domain/model/exam/facilitator-answer.js';
import {
  FACILITATOR_MATCHER_PROMPT_VERSION,
  MATCHER_SYSTEM_PROMPT,
  matcherPrompt,
  parseMatcherReply,
} from '#domain/model/exam/facilitator-matcher.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';

const MATCHER_TIMEOUT_MS = 60_000;
const MAX_ERROR_LENGTH = 300;

export interface MatcherOutcome {
  readonly match: FacilitatorMatch;
  readonly trace: MatcherTrace;
  readonly failed: boolean;
}

const EMPTY_TRACE: MatcherTrace = {
  mode: 'no_items',
  model: null,
  promptVersion: null,
  rawReply: null,
  answerIds: [],
  topicIds: [],
  ignoredLines: 0,
  durationMs: null,
  error: null,
};

export const BLOCKED_MATCHER_TRACE: MatcherTrace = { ...EMPTY_TRACE, mode: 'blocked' };

function matched(trace: MatcherTrace, match: FacilitatorMatch): MatcherOutcome {
  return { match, trace: { ...trace, answerIds: match.answerIds, topicIds: match.topicIds }, failed: false };
}

function reasonOf(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).slice(0, MAX_ERROR_LENGTH);
}

@Injectable()
export class FacilitatorQuestionMatcher {
  private readonly logger = new Logger(FacilitatorQuestionMatcher.name);

  constructor(@Inject(LLM_CLIENT) private readonly llm: LlmClient) {}

  async match(items: readonly ClarificationItem[], rule: string, question: string): Promise<MatcherOutcome> {
    if (items.length === 0) {
      return matched(EMPTY_TRACE, EMPTY_MATCH);
    }
    if (!this.llm.isConfigured()) {
      return matched({ ...EMPTY_TRACE, mode: 'terms' }, matchByTerms(items, question));
    }
    return this.matchWithLlm(items, rule, question);
  }

  private async matchWithLlm(
    items: readonly ClarificationItem[],
    rule: string,
    question: string,
  ): Promise<MatcherOutcome> {
    const trace: MatcherTrace = {
      ...EMPTY_TRACE,
      mode: 'llm',
      model: this.llm.modelName(),
      promptVersion: FACILITATOR_MATCHER_PROMPT_VERSION,
    };
    const startedAt = Date.now();
    try {
      const rawReply = await this.llm.complete(MATCHER_SYSTEM_PROMPT, matcherPrompt(items, rule, question), {
        timeoutMs: MATCHER_TIMEOUT_MS,
      });
      const parsed = parseMatcherReply(items, rawReply);
      return matched(
        { ...trace, rawReply, ignoredLines: parsed.ignoredLines, durationMs: Date.now() - startedAt },
        parsed,
      );
    } catch (error) {
      const reason = reasonOf(error);
      this.logger.error(`진행자 판별 실패: ${reason}`);
      return {
        match: EMPTY_MATCH,
        trace: { ...trace, mode: 'error', durationMs: Date.now() - startedAt, error: reason },
        failed: true,
      };
    }
  }
}
