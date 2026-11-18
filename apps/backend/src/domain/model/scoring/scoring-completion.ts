export interface ScoringCompletion {
  readonly sessionId: string;
  readonly rawText: string;
  readonly model: string;
  readonly promptVersion: string;
  readonly rubricVersion: string;
  readonly requestedAt: Date;
  readonly durationMs: number;
}
