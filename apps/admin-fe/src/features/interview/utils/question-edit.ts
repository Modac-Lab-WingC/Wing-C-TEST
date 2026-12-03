import type { GeneralQuestion, InterviewSpec, TargetedQuestion } from '@/features/interview/types/interview';

export const QUESTION_MAX = 300;
export const TARGETED_QUESTION_MAX = 1300;

export interface QuestionEdits {
  general: GeneralQuestion[];
  targeted: TargetedQuestion[];
}

export function questionEdits(spec: InterviewSpec): QuestionEdits {
  return {
    general: spec.general_questions.map((question) => ({ ...question })),
    targeted: spec.targeted_questions.map((question) => ({ ...question })),
  };
}

export function questionSignature(edits: QuestionEdits): string {
  return JSON.stringify([
    edits.general.map((question) => question.question.trim()),
    edits.targeted.map((question) => [question.question_id, question.question.trim()]),
  ]);
}

export function questionsKey(spec: InterviewSpec): string {
  return questionSignature(questionEdits(spec));
}

export function questionsComplete(edits: QuestionEdits): boolean {
  return [...edits.general, ...edits.targeted].every((question) => question.question.trim() !== '');
}

export function editedQuestions(edits: QuestionEdits): QuestionEdits {
  return {
    general: edits.general.map((question) => ({ ...question, question: question.question.trim() })),
    targeted: edits.targeted.map((question) => ({ ...question, question: question.question.trim(), answer: null })),
  };
}
