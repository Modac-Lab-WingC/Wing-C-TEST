import { BadRequestException } from '@nestjs/common';

import type { AssistantRequest } from '#application/service/assistant/assistant.service.js';
import type { LlmTurn } from '#domain/repository/assistant/llm-client.repository.js';

const MAX_MESSAGE_LENGTH = 4000;
const MAX_TURN_LENGTH = 20_000;
const MAX_PATH_LENGTH = 300;

function toTurn(value: unknown): LlmTurn | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  const role = record.role === 'assistant' ? 'assistant' : 'user';
  return typeof record.text === 'string' ? { role, text: record.text.slice(0, MAX_TURN_LENGTH) } : null;
}

export function parseAssistantChatBody(body: unknown): AssistantRequest {
  if (typeof body !== 'object' || body === null) {
    throw new BadRequestException('요청 본문이 필요합니다.');
  }
  const record = body as Record<string, unknown>;
  const message = record.message;
  if (typeof message !== 'string' || message.trim() === '' || message.length > MAX_MESSAGE_LENGTH) {
    throw new BadRequestException(`message 는 1~${String(MAX_MESSAGE_LENGTH)}자 문자열이어야 합니다.`);
  }
  const history = Array.isArray(record.history) ? record.history.map(toTurn).filter((turn) => turn !== null) : [];
  const activeFile = typeof record.activeFile === 'string' ? record.activeFile.slice(0, MAX_PATH_LENGTH) : null;
  return { message, history, activeFile };
}
