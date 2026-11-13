export class ExamSourceUnavailableError extends Error {
  constructor(
    readonly examId: string,
    readonly detail: string,
  ) {
    super(`문제 정보를 가져올 수 없습니다: ${examId}`);
    this.name = 'ExamSourceUnavailableError';
  }
}
