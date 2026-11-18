export class ScoringLlmUnavailableError extends Error {
  constructor(readonly sessionId: string) {
    super(`채점 AI 가 설정되지 않아 채점할 수 없습니다(GEMINI_API_KEY 없음): ${sessionId}`);
    this.name = 'ScoringLlmUnavailableError';
  }
}
