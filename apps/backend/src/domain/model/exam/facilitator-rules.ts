import type { ClarificationItem, MaterialItem } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage } from '#domain/entity/exam/exam-session.entity.js';

export const NO_MORE_INFORMATION = '추가로 드릴 정보가 없습니다.';

export function requestedMaterialIds(session: ExamSession, stage: ExamStage): string[] {
  return session.materialRequests.filter((record) => record.stage === stage).map((record) => record.materialId);
}

export function remainingMaterialRequests(session: ExamSession, stage: ExamStage, limit: number): number {
  return Math.max(0, limit - requestedMaterialIds(session, stage).length);
}

export function remainingQuestions(session: ExamSession, limit: number): number {
  return Math.max(0, limit - session.questions.length);
}

export function findMaterial(materials: readonly MaterialItem[], materialId: string): MaterialItem | null {
  return materials.find((item) => item.id === materialId) ?? null;
}

export function findClarificationByTerms(
  items: readonly ClarificationItem[],
  question: string,
): ClarificationItem | null {
  const normalized = question.toLowerCase();
  return items.find((item) => item.matchTerms.some((term) => normalized.includes(term.toLowerCase()))) ?? null;
}

export function answerFor(item: ClarificationItem | null, question: string): string {
  if (item === null) {
    return NO_MORE_INFORMATION;
  }
  const normalized = question.toLowerCase();
  const matched = item.matchTerms.some((term) => normalized.includes(term.toLowerCase()));
  if (matched || item.answerHint === null) {
    return item.answer;
  }
  return item.answerHint;
}
