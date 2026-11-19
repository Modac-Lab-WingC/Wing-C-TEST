import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type {
  LlmCallOptions,
  LlmChatRequest,
  LlmClient,
  LlmToolExecutor,
} from '#domain/repository/assistant/llm-client.repository.js';

import { readReply, toContents, toFunctionResponses, toToolsPayload } from './gemini-payload.js';
import { type JsonObject } from '#domain/model/common/json-value.js';

const DEFAULT_MODEL = 'gemini-3.8-flash';
const DEFAULT_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MAX_TOOL_ROUNDS = 100;
const DEFAULT_TIMEOUT_MS = 600_000;
const EMPTY_REPLY_RETRIES = 2;
const EMPTY_REPLY_NUDGE =
  '방금 응답이 비어 있었다. 쓸 파일을 몇 개씩 나눠 write_file 로 다시 호출하고, 모두 쓴 뒤 바꾼 점을 짧게 설명하라.';
const MAX_ERROR_BODY_LENGTH = 500;

@Injectable()
export class GeminiLlmClient implements LlmClient {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly apiBaseUrl: string;
  private readonly timeoutMs: number;
  private readonly maxToolRounds: number;
  private readonly logger = new Logger(GeminiLlmClient.name);

  constructor(config: ConfigService) {
    this.apiKey = config.get<string>('GEMINI_API_KEY', '');
    this.model = config.get<string>('GEMINI_MODEL', DEFAULT_MODEL);
    this.apiBaseUrl = config.get<string>('GEMINI_API_BASE_URL', DEFAULT_API_BASE_URL);
    this.timeoutMs = Number(config.get<string>('GEMINI_TIMEOUT_MS', String(DEFAULT_TIMEOUT_MS)));
    this.maxToolRounds = Number(config.get<string>('GEMINI_MAX_TOOL_ROUNDS', String(DEFAULT_MAX_TOOL_ROUNDS)));
  }

  isConfigured(): boolean {
    return this.apiKey !== '';
  }

  modelName(): string {
    return this.model;
  }

  async chat(request: LlmChatRequest, execute: LlmToolExecutor): Promise<string> {
    const contents: JsonObject[] = toContents(request.history, request.message);
    const tools = toToolsPayload(request.tools);
    let retries = 0;
    for (let round = 0; round < this.maxToolRounds; round += 1) {
      const reply = readReply(await this.generate({ systemInstruction: this.system(request.system), contents, tools }));
      if (reply.calls.length === 0 && reply.text === '' && retries < EMPTY_REPLY_RETRIES) {
        retries += 1;
        this.logger.warn(`빈 응답 (finishReason=${reply.finishReason || 'unknown'}) — 나눠 쓰도록 다시 요청`);
        contents.push({ role: 'user', parts: [{ text: EMPTY_REPLY_NUDGE }] });
        continue;
      }
      if (reply.calls.length === 0) {
        return reply.text;
      }
      contents.push(reply.content);
      const results = await Promise.all(
        reply.calls.map(async (call) => ({ name: call.name, result: await execute(call.name, call.args) })),
      );
      contents.push(toFunctionResponses(results));
    }
    const final = readReply(
      await this.generate({
        systemInstruction: this.system(request.system),
        contents,
        tools,
        toolConfig: { functionCallingConfig: { mode: 'NONE' } },
      }),
    );
    return final.text === ''
      ? '도구 호출 한도에 걸려 작업을 마치지 못했습니다. 요청을 나눠서 다시 해 주세요.'
      : final.text;
  }

  async complete(system: string, prompt: string, options: LlmCallOptions = {}): Promise<string> {
    const body = await this.generate(
      {
        systemInstruction: this.system(system),
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      },
      options.timeoutMs,
    );
    return readReply(body).text;
  }

  private system(text: string): JsonObject {
    return { parts: [{ text }] };
  }

  private async generate(payload: JsonObject, timeoutMs: number = this.timeoutMs): Promise<unknown> {
    const response = await fetch(`${this.apiBaseUrl}/${encodeURIComponent(this.model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      throw new Error(
        `Gemini 호출 실패 (${String(response.status)}): ${(await response.text()).slice(0, MAX_ERROR_BODY_LENGTH)}`,
      );
    }
    return response.json();
  }
}
