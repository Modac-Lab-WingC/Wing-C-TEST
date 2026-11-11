export class ReportSessionNotFoundError extends Error {
  constructor(readonly sessionId: string) {
    super(`응시 기록을 찾을 수 없습니다: ${sessionId}`);
    this.name = 'ReportSessionNotFoundError';
  }
}
