export class ExamRunFailedError extends Error {
  constructor(
    readonly userMessage: string,
    readonly detail: string,
  ) {
    super(`${userMessage} (${detail})`);
    this.name = 'ExamRunFailedError';
  }
}
