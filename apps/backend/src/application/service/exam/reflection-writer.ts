import { Inject, Injectable, Logger } from '@nestjs/common';

import type { AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
import type { ReflectionAuthor, ReflectionDraft } from '#domain/entity/exam/reflection-question.entity.js';
import { leaksEvaluationKit } from '#domain/model/assistant/safety-filter.js';
import { buildFallbackDrafts } from '#domain/model/exam/reflection-fallback.js';
import { parseReflectionDrafts } from '#domain/model/exam/reflection-rules.js';
import { LLM_CLIENT, type LlmClient } from '#domain/repository/assistant/llm-client.repository.js';

import { buildReflectionPrompt, REFLECTION_SYSTEM_PROMPT } from './reflection-prompt.js';
import type { ReflectionSource } from './reflection-source.js';

const MAX_LLM_ATTEMPTS = 2;
const TEST_FILE_PATTERN = /\.(test|spec)\.[cm]?[jt]sx?$/;

export interface WrittenReflection {
  readonly drafts: readonly ReflectionDraft[];
  readonly generatedBy: ReflectionAuthor;
}

function leaks(drafts: readonly ReflectionDraft[], traps: readonly AssistantTrap[]): boolean {
  return drafts.some((draft) => leaksEvaluationKit(draft.question, traps));
}

function focusFile(source: ReflectionSource): string | null {
  const edited = source.codingTurns.flatMap((turn) => turn.editedPaths).find((path) => !TEST_FILE_PATTERN.test(path));
  if (edited !== undefined) {
    return edited;
  }
  const largest = source.code
    .filter((file) => !TEST_FILE_PATTERN.test(file.path))
    .reduce<{ path: string; size: number } | null>(
      (best, file) =>
        best === null || file.content.length > best.size ? { path: file.path, size: file.content.length } : best,
      null,
    );
  return largest?.path ?? null;
}

function fallbackDrafts(source: ReflectionSource): ReflectionDraft[] {
  const traps = source.exam.evaluationTraps;
  const personal = buildFallbackDrafts({
    deliverables: source.exam.stageTwo.deliverables,
    focusFile: focusFile(source),
    firstAiRequest: source.codingTurns[0]?.message ?? null,
  });
  if (!leaks(personal, traps)) {
    return personal;
  }
  return buildFallbackDrafts({
    deliverables: source.exam.stageTwo.deliverables,
    focusFile: null,
    firstAiRequest: null,
  });
}

@Injectable()
export class ReflectionWriter {
  private readonly logger = new Logger(ReflectionWriter.name);

  constructor(@Inject(LLM_CLIENT) private readonly llm: LlmClient) {}

  async write(source: ReflectionSource): Promise<WrittenReflection> {
    if (this.llm.isConfigured()) {
      const prompt = buildReflectionPrompt(source);
      for (let attempt = 1; attempt <= MAX_LLM_ATTEMPTS; attempt += 1) {
        const drafts = await this.tryLlm(prompt, source.exam.evaluationTraps, attempt);
        if (drafts !== null) {
          return { drafts, generatedBy: 'llm' };
        }
      }
    }
    return { drafts: fallbackDrafts(source), generatedBy: 'fallback' };
  }

  private async tryLlm(
    prompt: string,
    traps: readonly AssistantTrap[],
    attempt: number,
  ): Promise<ReflectionDraft[] | null> {
    try {
      const drafts = parseReflectionDrafts(await this.llm.complete(REFLECTION_SYSTEM_PROMPT, prompt));
      if (drafts === null) {
        this.logger.warn(`마무리 질문 형식 오류 (시도 ${String(attempt)})`);
        return null;
      }
      if (leaks(drafts, traps)) {
        this.logger.warn(`마무리 질문에 평가 정보가 섞여 다시 만듭니다 (시도 ${String(attempt)})`);
        return null;
      }
      return drafts;
    } catch (error) {
      this.logger.error(
        `마무리 질문 생성 실패 (시도 ${String(attempt)}): ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }
}
