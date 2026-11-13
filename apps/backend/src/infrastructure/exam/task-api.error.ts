export class TaskApiError extends Error {
  constructor(
    readonly code: string,
    readonly detail: string,
    readonly status: number | null,
  ) {
    super(`Task API 오류 ${code}${status === null ? '' : ` (${String(status)})`}: ${detail}`);
    this.name = 'TaskApiError';
  }
}
