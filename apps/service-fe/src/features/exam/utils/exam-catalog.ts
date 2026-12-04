import type { ExamKind, ExamSession, ExamSummary } from '@/features/exam/types/exam';

export type KindFilter = 'all' | ExamKind;

export type ExamCardStatus = 'ready' | 'warming' | 'preparing' | 'in-progress' | 'finished';

export const KIND_LABELS: Record<ExamKind, string> = {
  frontend: '프론트엔드',
  backend: '백엔드',
  data: '데이터',
  other: '기타',
};

export const STATUS_LABELS: Record<ExamCardStatus, string> = {
  ready: '응시 가능',
  warming: '환경 준비 중',
  preparing: '준비 중',
  'in-progress': '진행 중',
  finished: '제출 완료',
};

const KIND_ORDER: readonly ExamKind[] = ['frontend', 'backend', 'data', 'other'];

export function availableKinds(exams: readonly ExamSummary[]): ExamKind[] {
  return KIND_ORDER.filter((kind) => exams.some((exam) => exam.kind === kind));
}

export function countOf(exams: readonly ExamSummary[], filter: KindFilter): number {
  return filter === 'all' ? exams.length : exams.filter((exam) => exam.kind === filter).length;
}

export function stagePlanLabel(exam: ExamSummary): string {
  if (exam.timeLimitMin === null) {
    return '2단계 과제 · 제한 시간은 시작할 때 안내됩니다';
  }
  if (exam.stageTwoTimeLimitMin === null) {
    return `1단계 ${String(exam.timeLimitMin)}분`;
  }
  return `2단계 · 1단계 ${String(exam.timeLimitMin)}분 + 2단계 ${String(exam.stageTwoTimeLimitMin)}분`;
}

export function cardStatusOf(exam: ExamSummary, session: ExamSession | null): ExamCardStatus {
  if (exam.availability !== 'ready') {
    return exam.availability;
  }
  if (session === null) {
    return 'ready';
  }
  return session.finishedAt === null ? 'in-progress' : 'finished';
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}

const AVAILABILITY_ORDER: Record<ExamSummary['availability'], number> = { ready: 0, warming: 1, preparing: 2 };

function byAvailabilityThenTitle(left: ExamSummary, right: ExamSummary): number {
  if (left.availability !== right.availability) {
    return AVAILABILITY_ORDER[left.availability] - AVAILABILITY_ORDER[right.availability];
  }
  return left.title.localeCompare(right.title, 'ko');
}

export function filterExams(exams: readonly ExamSummary[], filter: KindFilter, query: string): ExamSummary[] {
  const needle = normalize(query);
  return exams
    .filter((exam) => filter === 'all' || exam.kind === filter)
    .filter((exam) => needle === '' || normalize(exam.title).includes(needle))
    .toSorted(byAvailabilityThenTitle);
}
