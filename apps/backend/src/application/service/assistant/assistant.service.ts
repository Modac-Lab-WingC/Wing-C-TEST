import { Inject, Injectable, Logger } from '@nestjs/common';

import type { AssistantMode } from '#domain/entity/exam/exam-package.entity.js';
import type { ForbiddenCondition } from '#domain/model/assistant/implementation-guard.js';
import {
  type BlockReason,
  BLOCK_MESSAGES,
  LEAK_REPLACEMENT,
  detectBlockReason,
  leaksTrap,
  maskPersonalInfo,
} from '#domain/model/assistant/safety-filter.js';
import { LLM_CLIENT, type LlmClient, type LlmTurn } from '#domain/repository/assistant/llm-client.repository.js';
import { assertSessionOpen } from '#domain/model/exam/session-rules.js';

import { toSessionView } from '../exam/exam-views.js';
import { blockedItemIdsOf } from '../exam/problem-view.js';
import type { SessionContext } from '../exam/session-access.js';

import { buildSystemPrompt, ASSISTANT_TOOLS } from './assistant-prompt.js';
import { AssistantSessionGateway, type AssistantHistoryEntry } from './assistant-session-gateway.js';
import { AssistantToolbox, type FileEdit, type ToolboxRun } from './assistant-toolbox.js';
import { ImplementationGuardService } from './implementation-guard.service.js';

const MAX_HISTORY_TURNS = 20;
const MAX_MESSAGE_LENGTH = 4000;

export interface AssistantRequest {
  readonly history: readonly LlmTurn[];
  readonly message: string;
  readonly activeFile: string | null;
}

export interface AssistantReply {
  readonly reply: string;
  readonly blocked: boolean;
  readonly edits: readonly FileEdit[];
}

const MAX_CONTEXT_FILE_LENGTH = 20_000;

function withActiveFile(message: string, activeFile: string | null, content: string | null): string {
  if (activeFile === null) {
    return message;
  }
  const body = content === null ? '' : `\n\n현재 내용:\n\`\`\`\n${content.slice(0, MAX_CONTEXT_FILE_LENGTH)}\n\`\`\``;
  return `${message}\n\n(지원자가 지금 에디터에서 연 파일: ${activeFile})${body}`;
}

interface TurnInput {
  readonly request: AssistantRequest;
  readonly message: string;
  readonly conditions: readonly ForbiddenCondition[];
}

interface TurnAudit {
  readonly tools: unknown;
  readonly blockReason: BlockReason | 'not_configured' | null;
  readonly leakedOriginal: string | null;
  readonly assistantMode: AssistantMode;
}

function payloadOf(
  request: AssistantRequest,
  message: string,
  reply: AssistantReply,
  audit: TurnAudit,
): Record<string, unknown> {
  return {
    request: { message, activeFile: request.activeFile, historyTurns: request.history.length },
    response: {
      reply: reply.reply,
      blocked: reply.blocked,
      facilitatorUsed: false,
      edits: reply.edits,
      blockReason: audit.blockReason,
      leaked: audit.leakedOriginal !== null,
      leakedOriginal: audit.leakedOriginal,
    },
    toolCalls: audit.tools,
    assistantMode: audit.assistantMode,
  };
}

@Injectable()
export class AssistantService {
  private readonly logger = new Logger(AssistantService.name);

  constructor(
    private readonly gateway: AssistantSessionGateway,
    @Inject(LLM_CLIENT) private readonly llm: LlmClient,
    private readonly toolbox: AssistantToolbox,
    private readonly guard: ImplementationGuardService,
  ) {}

  history(sessionId: string): Promise<AssistantHistoryEntry[]> {
    return this.gateway.history(sessionId);
  }

  async chat(sessionId: string, request: AssistantRequest): Promise<AssistantReply> {
    const message = maskPersonalInfo(request.message.trim().slice(0, MAX_MESSAGE_LENGTH));
    const context = await this.gateway.context(sessionId);
    assertSessionOpen(context.session);
    const blockReason = detectBlockReason(message, context.exam.assistantBlockedTerms, blockedItemIdsOf(context.exam));
    if (blockReason !== null || !this.llm.isConfigured()) {
      const text =
        blockReason === null ? 'AI 도우미가 설정되지 않았습니다 (GEMINI_API_KEY 없음).' : BLOCK_MESSAGES[blockReason];
      const reply: AssistantReply = { reply: text, blocked: true, edits: [] };
      await this.gateway.record(context, {
        blocked: true,
        payload: payloadOf(request, message, reply, {
          tools: [],
          blockReason: blockReason ?? 'not_configured',
          leakedOriginal: null,
          assistantMode: context.exam.assistantMode,
        }),
      });
      return reply;
    }
    const conditions = this.guard.conditionsFor(context.exam, context.session);
    const run = this.toolbox.begin(sessionId, this.guard.guardFor(conditions));
    const generated = await this.callLlm(context, { request, message, conditions }, run);
    const leaked = leaksTrap(generated, context.exam.assistantTraps);
    const text = leaked ? LEAK_REPLACEMENT : generated;
    const reply: AssistantReply = {
      reply: text,
      blocked: false,
      edits: run.edits(),
    };
    await this.gateway.record(context, {
      blocked: false,
      payload: payloadOf(request, message, reply, {
        tools: run.logs(),
        blockReason: null,
        leakedOriginal: leaked ? generated : null,
        assistantMode: context.exam.assistantMode,
      }),
    });
    return reply;
  }
  private async callLlm(context: SessionContext, input: TurnInput, run: ToolboxRun): Promise<string> {
    const { request, message, conditions } = input;
    const activeContent = await this.toolbox.readForContext(context.session.id, request.activeFile);
    try {
      return await this.llm.chat(
        {
          system: buildSystemPrompt(
            toSessionView(context.session, context.exam),
            context.exam.assistantMode,
            context.exam.assistantTraps,
            conditions,
          ),
          history: request.history
            .slice(-MAX_HISTORY_TURNS)
            .map((turn) => ({ ...turn, text: maskPersonalInfo(turn.text) })),
          message: withActiveFile(message, request.activeFile, activeContent),
          tools: ASSISTANT_TOOLS,
        },
        run.execute,
      );
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : String(error));
      return 'AI 도우미 호출에 실패했습니다. 잠시 후 다시 시도해 주세요.';
    }
  }
}
