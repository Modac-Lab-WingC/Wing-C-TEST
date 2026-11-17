export interface ReflectionQuestionRecord {
  readonly sessionId: string;
  readonly position: number;
  readonly kind: string;
  readonly question: string;
  readonly answer: string | null;
  readonly generatedBy: string | null;
  readonly createdAt: Date;
  readonly answeredAt: Date | null;
}
