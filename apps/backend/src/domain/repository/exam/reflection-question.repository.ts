import type {
  ReflectionAuthor,
  ReflectionDraft,
  ReflectionQuestion,
} from '#domain/entity/exam/reflection-question.entity.js';

export const REFLECTION_QUESTION_REPOSITORY = Symbol('ReflectionQuestionRepository');

export interface ReflectionQuestionSet {
  readonly sessionId: string;
  readonly drafts: readonly ReflectionDraft[];
  readonly generatedBy: ReflectionAuthor;
  readonly createdAt: Date;
}

export interface ReflectionQuestionRepository {
  list(sessionId: string): Promise<ReflectionQuestion[]>;
  createSet(set: ReflectionQuestionSet): Promise<void>;
  saveAnswer(sessionId: string, position: number, answer: string): Promise<void>;
  complete(sessionId: string, answeredAt: Date): Promise<void>;
}
