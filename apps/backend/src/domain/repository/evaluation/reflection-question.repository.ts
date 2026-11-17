import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';

export const REFLECTION_QUESTION_READER = Symbol('ReflectionQuestionReader');

export interface ReflectionQuestionReader {
  listForSessions(sessionIds: readonly string[]): Promise<ReflectionQuestionRecord[]>;
}
