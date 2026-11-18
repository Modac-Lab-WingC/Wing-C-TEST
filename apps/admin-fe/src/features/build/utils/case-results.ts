import type { BuildCases, CaseResult, CaseView } from '@/features/build/types/build';
import { mustFailHidden, sortTargets, targetKindOf } from '@/features/build/utils/verify-targets';

export interface CaseCell {
  label: string;
  good: boolean;
  message: string;
}

export interface UnmatchedResult {
  id: string;
  kind: string;
}

function matchesCase(resultId: string, caseId: string): boolean {
  return resultId === caseId || resultId.toLowerCase().startsWith(caseId);
}

function failureLabel(result: CaseResult, intended: boolean): string {
  const reason = result.reason ? ` ${result.reason}` : '';
  return `✗${reason}${intended ? ' (의도)' : ''}`;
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
  return { label: result.passed ? '✓' : failureLabel(result, intended), good, message: result.message ?? '' };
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
    label: result.passed ? '✓' : failureLabel(result, false),
    good: result.passed,
    message: result.message ?? '',
  };
}
