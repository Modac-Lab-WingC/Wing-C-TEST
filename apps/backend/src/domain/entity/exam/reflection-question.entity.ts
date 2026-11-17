export type ReflectionKind = 'diagnosis' | 'prevention' | 'design' | 'ai_collaboration';

export type ReflectionMode = 'diagnosis' | 'prevention';

export type ReflectionAuthor = 'llm' | 'fallback';

export type ReflectionStatus = 'generating' | 'ready' | 'completed';

export interface ReflectionDraft {
  readonly position: number;
  readonly kind: ReflectionKind;
  readonly question: string;
}

export interface ReflectionQuestion extends ReflectionDraft {
  readonly answer: string | null;
  readonly generatedBy: ReflectionAuthor;
  readonly createdAt: string;
  readonly answeredAt: string | null;
}
