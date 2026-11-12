export class ExamSessionNotFoundError extends Error {
  constructor(readonly sessionId: string) {
    super(`응시 세션을 찾을 수 없습니다: ${sessionId}`);
    this.name = 'ExamSessionNotFoundError';
  }
}
