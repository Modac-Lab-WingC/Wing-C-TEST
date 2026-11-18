import type { AcceptanceCoverage } from '#domain/entity/exam/exam-package.entity.js';
import { asArray, asRecord } from '#domain/model/common/json-value.js';

import type { ProblemUnit } from './problem-document.js';
import type { PublicCheck, PublicCheckReport, PublicCheckReportView, PublicCheckView } from './test-report.js';

const CHECK_NUMBER_PATTERN = /^pt(\d+)$/i;

export interface CheckRevealContext {
  readonly acceptance: readonly ProblemUnit[] | null;
  readonly revealedUnitIds: ReadonlySet<string>;
  readonly coverage: readonly AcceptanceCoverage[];
  readonly receivedFactIds: ReadonlySet<string>;
}

function checkNumber(check: PublicCheck, index: number): number {
  const match = CHECK_NUMBER_PATTERN.exec(check.id);
  return match === null ? index + 1 : Number(match[1]);
}

function coveredRevealed(number: number, context: CheckRevealContext): boolean {
  const coverage = context.coverage.find((item) => item.checkNumber === number);
  return coverage === undefined || coverage.factIds.some((id) => context.receivedFactIds.has(id));
}

function hiddenCheck(check: PublicCheck, number: number, unitId: string | null): PublicCheckView {
  return { ...check, criterion: `공개 기준 ${String(number)}`, unitId, revealed: false };
}

function maskCheck(check: PublicCheck, index: number, context: CheckRevealContext): PublicCheckView {
  const number = checkNumber(check, index);
  if (context.acceptance === null) {
    return coveredRevealed(number, context)
      ? { ...check, unitId: null, revealed: true }
      : hiddenCheck(check, number, null);
  }
  const unitId = context.acceptance[number - 1]?.id ?? null;
  if (unitId !== null && context.revealedUnitIds.has(unitId)) {
    return { ...check, unitId, revealed: true };
  }
  return hiddenCheck(check, number, unitId);
}

export function maskPublicCheckReport(report: PublicCheckReport, context: CheckRevealContext): PublicCheckReportView {
  return { ...report, checks: report.checks.map((check, index) => maskCheck(check, index, context)) };
}

export function isPublicCheckReport(value: unknown): value is PublicCheckReport {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const checks = asRecord(value).checks;
  return Array.isArray(checks) && asArray(checks).every((item) => typeof asRecord(item).id === 'string');
}
