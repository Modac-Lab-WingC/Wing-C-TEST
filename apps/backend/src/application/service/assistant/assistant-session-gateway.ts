import { Inject, Injectable } from '@nestjs/common';

import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RECORD_REPOSITORY, type ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { requireSessionContext, type SessionContext } from '../exam/session-access.js';
import { MAX_CONVERSATION_EXCHANGES, conversationTurns } from '#domain/model/assistant/conversation-history.js';
import { type JsonObject, asRecord, asString } from '#domain/model/common/json-value.js';
import type { LlmTurn } from '#domain/repository/assistant/llm-client.repository.js';

export interface AssistantHistoryEntry {
  readonly message: string;
  readonly reply: string;
  readonly blocked: boolean;
  readonly edits: ReadonlyArray<{ path: string; summary: string }>;
  readonly at: string;
}

function toHistoryEntry(payload: JsonObject, blocked: boolean, at: Date): AssistantHistoryEntry {
  const request = asRecord(payload.request);
  const response = asRecord(payload.response);
  const edits = Array.isArray(response.edits) ? response.edits.map(asRecord) : [];
  return {
    message: asString(request.message),
    reply: asString(response.reply),
    blocked,
    edits: edits.map((edit) => ({ path: asString(edit.path), summary: asString(edit.summary) })),
    at: at.toISOString(),
  };
}

export interface AssistantTurn {
  readonly blocked: boolean;
  readonly payload: Record<string, unknown>;
}

@Injectable()
export class AssistantSessionGateway {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_RECORD_REPOSITORY) private readonly records: ExamRecordRepository,
  ) {}

  context(sessionId: string): Promise<SessionContext> {
    return requireSessionContext(this.sessions, this.packages, sessionId);
  }

  async history(sessionId: string): Promise<AssistantHistoryEntry[]> {
    await this.context(sessionId);
    const turns = await this.records.listAssistantTurns(sessionId, 'coding');
    return turns.map((turn) => toHistoryEntry(turn.payload, turn.blocked, turn.createdAt));
  }

  async conversation(sessionId: string): Promise<LlmTurn[]> {
    const turns = await this.records.listRecentUnblockedAssistantTurns(sessionId, 'coding', MAX_CONVERSATION_EXCHANGES);
    return conversationTurns(turns.map((turn) => toHistoryEntry(turn.payload, turn.blocked, turn.createdAt)));
  }

  async record(context: SessionContext, turn: AssistantTurn): Promise<void> {
    const latest = await this.sessions.findById(context.session.id);
    await this.records.saveAssistantTurn({
      sessionId: context.session.id,
      examId: context.exam.id,
      stage: latest?.stage ?? context.session.stage,
      channel: 'coding',
      blocked: turn.blocked,
      createdAt: new Date(),
      payload: turn.payload,
    });
  }
}
