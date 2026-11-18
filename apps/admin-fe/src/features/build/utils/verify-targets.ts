import type { VerifySummary } from '@/features/build/types/build';

export type TargetKind = 'starter' | 'naive' | 'accepted';

const STARTER_TARGET = 'starter-only';
const NAIVE_PREFIX = 'naive';

const TARGET_ORDER: Record<TargetKind, number> = { starter: 0, naive: 1, accepted: 2 };

export const TARGET_KIND_LABEL: Record<TargetKind, string> = {
  starter: '시작 코드',
  naive: '흔한 구현',
  accepted: '허용 구현',
};

export function targetKindOf(name: string): TargetKind {
  if (name === STARTER_TARGET) {
    return 'starter';
  }
  return name.startsWith(NAIVE_PREFIX) ? 'naive' : 'accepted';
}

export function mustFailHidden(kind: TargetKind): boolean {
  return kind !== 'accepted';
}

export function sortTargets(names: string[]): string[] {
  return [...names].sort((a, b) => TARGET_ORDER[targetKindOf(a)] - TARGET_ORDER[targetKindOf(b)] || a.localeCompare(b));
}

export const TARGET_EXPECTATION: Record<TargetKind, string> = {
  starter: '숨은 테스트 모두 실패',
  naive: '숨은 테스트 모두 실패 · 공개 테스트 모두 통과',
  accepted: '숨은·공개 테스트 모두 통과',
};

export interface VerifyRow {
  name: string;
  kind: TargetKind;
  summary: VerifySummary;
  hiddenOk: boolean;
  publicOk: boolean;
  extraFailures: string[];
  problems: string[];
}

function rowProblems(kind: TargetKind, summary: VerifySummary, hiddenOk: boolean, publicOk: boolean): string[] {
  const problems: string[] = [];
  if (!hiddenOk) {
    problems.push(
      mustFailHidden(kind)
        ? `숨은 테스트 ${String(summary.hidden_passed)}개를 통과함`
        : `숨은 테스트 ${String(summary.hidden_total - summary.hidden_passed)}개 실패`,
    );
  }
  if (!publicOk) {
    problems.push(`공개 테스트 ${String(summary.public_total - summary.public_passed)}개 실패`);
  }
  return problems;
}

export function verifyRows(verification: Record<string, VerifySummary>): VerifyRow[] {
  return sortTargets(Object.keys(verification)).flatMap((name) => {
    const summary = verification[name];
    if (summary === undefined) {
      return [];
    }
    const kind = targetKindOf(name);
    const hiddenOk = mustFailHidden(kind)
      ? summary.hidden_passed === 0
      : summary.hidden_passed === summary.hidden_total;
    const publicOk = kind === 'starter' || summary.public_passed === summary.public_total;
    const extraFailures = [
      ...(summary.existing_failed ?? []).map((test) => `기존 ${test}`),
      ...(summary.selftest_failed ?? []).map((test) => `자체 점검 ${test}`),
    ];
    const problems = [...rowProblems(kind, summary, hiddenOk, publicOk), ...extraFailures];
    return [{ name, kind, summary, hiddenOk, publicOk, extraFailures, problems }];
  });
}
