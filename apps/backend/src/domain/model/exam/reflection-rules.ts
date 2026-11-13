import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import type {
  ReflectionDraft,
  ReflectionKind,
  ReflectionQuestion,
  ReflectionStatus,
} from '#domain/entity/exam/reflection-question.entity.js';

export const REFLECTION_KINDS: readonly ReflectionKind[] = ['diagnosis', 'design', 'ai_collaboration'];
export const MAX_REFLECTION_ANSWER_LENGTH = 3000;
export const MIN_REFLECTION_QUESTION_LENGTH = 10;
export const MAX_REFLECTION_QUESTION_LENGTH = 300;

const CODE_DELIVERABLE_PATTERN = /구현\s*코드|수정된\s*코드|코드\s*수정/;
const JSON_OBJECT_PATTERN = /\{[\s\S]*\}/;

export function reflectionStatus(questions: readonly ReflectionQuestion[]): ReflectionStatus {
  if (questions.length === 0) {
    return 'generating';
  }
  return questions.every((question) => question.answeredAt !== null) ? 'completed' : 'ready';
}

export function assertReflectionAvailable(session: ExamSession): void {
  if (session.finishedAt === null) {
    throw new ExamRuleViolationError('마무리 질문은 최종 제출 후에 열립니다.');
  }
}

export function assertReflectionEditable(session: ExamSession, questions: readonly ReflectionQuestion[]): void {
  assertReflectionAvailable(session);
  const status = reflectionStatus(questions);
  if (status === 'generating') {
    throw new ExamRuleViolationError('마무리 질문을 아직 만드는 중입니다. 잠시 후 다시 시도해 주세요.');
  }
  if (status === 'completed') {
    throw new ExamRuleViolationError('이미 답변을 제출해 더 이상 바꿀 수 없습니다.');
  }
}

export function assertKnownPosition(questions: readonly ReflectionQuestion[], position: number): void {
  if (!questions.some((question) => question.position === position)) {
    throw new ExamRuleViolationError(`없는 질문 번호입니다: ${String(position)}`);
  }
}

export function assertAllAnswered(questions: readonly ReflectionQuestion[]): void {
  if (questions.some((question) => (question.answer ?? '').trim() === '')) {
    throw new ExamRuleViolationError('모든 질문에 답한 뒤 제출해 주세요.');
  }
}

export function diagnosisDeliverables(deliverables: readonly string[]): string[] {
  return deliverables.filter((item) => item.trim() !== '' && !CODE_DELIVERABLE_PATTERN.test(item));
}

function readDraft(value: unknown, index: number): ReflectionDraft | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  const question = typeof record.question === 'string' ? record.question.replace(/\s+/g, ' ').trim() : '';
  const kind = REFLECTION_KINDS[index];
  if (
    kind === undefined ||
    question.length < MIN_REFLECTION_QUESTION_LENGTH ||
    question.length > MAX_REFLECTION_QUESTION_LENGTH
  ) {
    return null;
  }
  return { position: index + 1, kind, question };
}

function parseJsonObject(raw: string): unknown {
  const match = JSON_OBJECT_PATTERN.exec(raw);
  if (match === null) {
    return null;
  }
  try {
    return JSON.parse(match[0]) as unknown;
  } catch {
    return null;
  }
}

export function parseReflectionDrafts(raw: string): ReflectionDraft[] | null {
  const parsed = parseJsonObject(raw);
  if (typeof parsed !== 'object' || parsed === null) {
    return null;
  }
  const items = (parsed as Record<string, unknown>).questions;
  if (!Array.isArray(items) || items.length !== REFLECTION_KINDS.length) {
    return null;
  }
  const drafts = items.map((item, index) => readDraft(item, index));
  return drafts.every((draft) => draft !== null) ? drafts : null;
}
