import type { LlmTurn } from '#domain/repository/assistant/llm-client.repository.js';

import { maskPersonalInfo } from './safety-filter.js';

export const MAX_CONVERSATION_EXCHANGES = 10;
const MAX_TURN_LENGTH = 20_000;

export interface ConversationExchange {
  readonly message: string;
  readonly reply: string;
}

function hasBothSides(exchange: ConversationExchange): boolean {
  return exchange.message.trim() !== '' && exchange.reply.trim() !== '';
}

function toTurn(role: LlmTurn['role'], text: string): LlmTurn {
  return { role, text: maskPersonalInfo(text.slice(0, MAX_TURN_LENGTH)) };
}

export function conversationTurns(exchanges: readonly ConversationExchange[]): LlmTurn[] {
  return exchanges
    .filter(hasBothSides)
    .slice(-MAX_CONVERSATION_EXCHANGES)
    .flatMap((exchange) => [toTurn('user', exchange.message), toTurn('assistant', exchange.reply)]);
}
