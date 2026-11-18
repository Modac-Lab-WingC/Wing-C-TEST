import type { LlmTool, LlmTurn } from '#domain/repository/assistant/llm-client.repository.js';
import { type JsonObject, asArray, asRecord } from '#domain/model/common/json-value.js';

export interface GeminiFunctionCall {
  readonly name: string;
  readonly args: Record<string, unknown>;
}

export interface GeminiReply {
  readonly content: JsonObject;
  readonly text: string;
  readonly calls: readonly GeminiFunctionCall[];
  readonly finishReason: string;
}

export function toContents(history: readonly LlmTurn[], message: string): JsonObject[] {
  const turns = history.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.text }],
  }));
  return [...turns, { role: 'user', parts: [{ text: message }] }];
}

export function toToolsPayload(tools: readonly LlmTool[]): JsonObject[] {
  if (tools.length === 0) {
    return [];
  }
  return [
    {
      functionDeclarations: tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      })),
    },
  ];
}

export function readReply(body: unknown): GeminiReply {
  const candidate = asRecord(asArray(asRecord(body).candidates)[0]);
  const content = asRecord(candidate.content);
  const parts = asArray(content.parts).map(asRecord);
  const text = parts
    .filter((part) => typeof part.text === 'string' && part.thought !== true)
    .map((part) => String(part.text))
    .join('');
  const calls = parts
    .map((part) => asRecord(part.functionCall))
    .filter((call) => typeof call.name === 'string')
    .map((call) => ({ name: String(call.name), args: asRecord(call.args) }));
  const finishReason = typeof candidate.finishReason === 'string' ? candidate.finishReason : '';
  return { content: { role: 'model', parts: asArray(content.parts) }, text, calls, finishReason };
}

export function toFunctionResponses(results: ReadonlyArray<{ name: string; result: unknown }>): JsonObject {
  return {
    role: 'user',
    parts: results.map((item) => ({
      functionResponse: { name: item.name, response: { result: item.result } },
    })),
  };
}
