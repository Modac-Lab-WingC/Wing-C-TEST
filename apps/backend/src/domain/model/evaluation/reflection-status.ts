import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';

export type ReflectionStatus = 'none' | 'ready' | 'completed';

export function decideReflectionStatus(questions: readonly ReflectionQuestionRecord[]): ReflectionStatus {
  if (questions.length === 0) {
    return 'none';
  }
  return questions.every((question) => question.answeredAt !== null) ? 'completed' : 'ready';
}

export function orderReflectionQuestions(questions: readonly ReflectionQuestionRecord[]): ReflectionQuestionRecord[] {
  return [...questions].sort((left, right) => left.position - right.position);
}
