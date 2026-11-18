import type { AcceptanceView, BuildCases, CaseResult, CaseView } from '@/features/build/types/build';
import { mustFailHidden, sortTargets, targetKindOf } from '@/features/build/utils/verify-targets';

export interface CaseCell {
  passed: boolean;
  good: boolean;
  reason: string | null;
  intended: boolean;
  message: string;
}

export interface UnmatchedResult {
  id: string;
  kind: string;
}

function matchesCase(resultId: string, caseId: string): boolean {
  return resultId === caseId || resultId.toLowerCase().startsWith(caseId);
}

export function resultTargets(cases: BuildCases): string[] {
  return sortTargets(Object.keys(cases.results));
}

function resultsOf(cases: BuildCases, target: string): CaseResult[] {
  return cases.results[target] ?? [];
}

export function hasCaseResults(cases: BuildCases): boolean {
  return resultTargets(cases).some((target) => resultsOf(cases, target).length > 0);
}

export function caseCell(cases: BuildCases, target: string, caseView: CaseView): CaseCell | null {
  const result = resultsOf(cases, target).find((item) => matchesCase(item.id, caseView.id));
  if (result === undefined) {
    return null;
  }
  const kind = targetKindOf(target);
  const shouldPass = !(caseView.kind === 'hidden' && mustFailHidden(kind));
  const good = (kind === 'starter' && caseView.kind === 'public') || result.passed === shouldPass;
  const intended = !result.passed && Boolean(caseView.intended_reason) && result.reason === caseView.intended_reason;
  return { passed: result.passed, good, reason: result.reason ?? null, intended, message: result.message ?? '' };
}

export function unmatchedResults(cases: BuildCases): UnmatchedResult[] {
  const isKnown = (id: string) => cases.cases.some((caseView) => matchesCase(id, caseView.id));
  const found = new Map<string, string>();
  for (const target of resultTargets(cases)) {
    for (const result of resultsOf(cases, target)) {
      if (!isKnown(result.id) && !found.has(result.id)) {
        found.set(result.id, result.kind);
      }
    }
  }
  return [...found].map(([id, kind]) => ({ id, kind }));
}

export function unmatchedCell(cases: BuildCases, target: string, resultId: string): CaseCell | null {
  const result = resultsOf(cases, target).find((item) => item.id === resultId);
  if (result === undefined) {
    return null;
  }
  return {
    passed: result.passed,
    good: result.passed,
    reason: result.reason ?? null,
    intended: false,
    message: result.message ?? '',
  };
}

function allAcceptance(cases: BuildCases): AcceptanceView[] {
  return [...cases.acceptance_hidden, ...cases.acceptance_public];
}

export function acceptanceOf(cases: BuildCases, acId: string): AcceptanceView | undefined {
  return allAcceptance(cases).find((item) => item.ac_id === acId);
}

export function looseAcceptance(cases: BuildCases): AcceptanceView[] {
  const used = new Set(cases.cases.map((caseView) => caseView.ac_id));
  return allAcceptance(cases).filter((item) => !used.has(item.ac_id));
}

export function unexpectedCount(cases: BuildCases): number {
  const targets = resultTargets(cases);
  return cases.cases.reduce(
    (sum, caseView) => sum + targets.filter((target) => caseCell(cases, target, caseView)?.good === false).length,
    0,
  );
}
