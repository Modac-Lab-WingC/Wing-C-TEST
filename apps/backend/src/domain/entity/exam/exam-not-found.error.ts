export class ExamNotFoundError extends Error {
  constructor(readonly examId: string) {
    super(`문제를 찾을 수 없습니다: ${examId}`);
    this.name = 'ExamNotFoundError';
  }
}
