export const LLM_CLIENT = Symbol('LlmClient');

export interface LlmTool {
  readonly name: string;
  readonly description: string;
  readonly parameters: Record<string, unknown>;
}

export interface LlmTurn {
  readonly role: 'user' | 'assistant';
  readonly text: string;
}

export interface LlmChatRequest {
  readonly system: string;
  readonly history: readonly LlmTurn[];
  readonly message: string;
  readonly tools: readonly LlmTool[];
}

export interface LlmCallOptions {
  readonly timeoutMs?: number;
}

export type LlmToolExecutor = (name: string, args: Record<string, unknown>) => Promise<unknown>;

export interface LlmClient {
  isConfigured(): boolean;
  modelName(): string;
  chat(request: LlmChatRequest, execute: LlmToolExecutor): Promise<string>;
  complete(system: string, prompt: string, options?: LlmCallOptions): Promise<string>;
}
