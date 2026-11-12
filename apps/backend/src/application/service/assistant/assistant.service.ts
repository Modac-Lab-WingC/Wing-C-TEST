import { Inject, Injectable, Logger } from '@nestjs/common';

import type { AssistantLogRecord } from '#domain/entity/exam/exam-session.entity.js';
import type { AssistantMode } from '#domain/entity/exam/exam-package.entity.js';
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
import { nowIso, type SessionContext } from '../exam/session-access.js';

import { buildSystemPrompt, ASSISTANT_TOOLS } from './assistant-prompt.js';
import { AssistantSessionGateway, type AssistantHistoryEntry } from './assistant-session-gateway.js';
import { AssistantToolbox, type FileEdit, type ToolboxRun } from './assistant-toolbox.js';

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
  readonly facilitatorUsed: boolean;
}

const MAX_CONTEXT_FILE_LENGTH = 20_000;

function withActiveFile(message: string, activeFile: string | null, content: string | null): string {
  if (activeFile === null) {
    return message;
  }
  const body = content === null ? '' : `\n\n현재 내용:\n\`\`\`\n${content.slice(0, MAX_CONTEXT_FILE_LENGTH)}\n\`\`\``;
  return `${message}\n\n(지원자가 지금 에디터에서 연 파일: ${activeFile})${body}`;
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
      facilitatorUsed: reply.facilitatorUsed,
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
  ) {}

  history(sessionId: string): Promise<AssistantHistoryEntry[]> {
    return this.gateway.history(sessionId);
  }

  async chat(sessionId: string, request: AssistantRequest): Promise<AssistantReply> {
    const message = maskPersonalInfo(request.message.trim().slice(0, MAX_MESSAGE_LENGTH));
    const context = await this.gateway.context(sessionId);
    assertSessionOpen(context.session);
    const blockReason = detectBlockReason(message, context.exam.assistantBlockedTerms);
    if (blockReason !== null || !this.llm.isConfigured()) {
      const text =
        blockReason === null ? 'AI 도우미가 설정되지 않았습니다 (GEMINI_API_KEY 없음).' : BLOCK_MESSAGES[blockReason];
      const reply: AssistantReply = { reply: text, blocked: true, edits: [], facilitatorUsed: false };
      await this.gateway.record(context, {
        blocked: true,
        logs: [this.log('blocked', message), this.log('assistant', text)],
        payload: payloadOf(request, message, reply, {
          tools: [],
          blockReason: blockReason ?? 'not_configured',
          leakedOriginal: null,
          assistantMode: context.exam.assistantMode,
        }),
      });
      return reply;
    }
    const run = this.toolbox.begin(sessionId);
    const generated = await this.callLlm(context, request, message, run);
    const leaked = leaksTrap(generated, context.exam.assistantTraps);
    const text = leaked ? LEAK_REPLACEMENT : generated;
    const reply: AssistantReply = {
      reply: text,
      blocked: false,
      edits: run.edits(),
      facilitatorUsed: run.facilitatorUsed(),
    };
    await this.gateway.record(context, {
      blocked: false,
      logs: [
        this.log('candidate', message),
        ...run.logs(),
        ...(leaked ? [this.log('blocked', `leak: ${generated}`)] : []),
        this.log('assistant', text),
      ],
      payload: payloadOf(request, message, reply, {
        tools: run.logs(),
        blockReason: null,
        leakedOriginal: leaked ? generated : null,
        assistantMode: context.exam.assistantMode,
      }),
    });
    return reply;
  }
  private async callLlm(
    context: SessionContext,
    request: AssistantRequest,
    message: string,
    run: ToolboxRun,
  ): Promise<string> {
    const activeContent = await this.toolbox.readForContext(context.session.id, request.activeFile);
    try {
      return await this.llm.chat(
        {
          system: buildSystemPrompt(
            toSessionView(context.session, context.exam),
            context.exam.assistantMode,
            context.exam.assistantTraps,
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

  private log(role: AssistantLogRecord['role'], text: string): AssistantLogRecord {
    return { role, text, at: nowIso() };
  }
}
