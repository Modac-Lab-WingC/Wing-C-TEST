export type ScoreConfirmationFailure = 'not_scored' | 'stale_scoring' | 'invalid_scores';

export class ScoreConfirmationError extends Error {
  constructor(
    readonly failure: ScoreConfirmationFailure,
    message: string,
  ) {
    super(message);
    this.name = 'ScoreConfirmationError';
  }
}
