import { asArray, asRecord } from '#domain/model/common/json-value.js';

import type { ProblemUnit } from './problem-document.js';
import type { PublicCheck, PublicCheckReport, PublicCheckReportView, PublicCheckView } from './test-report.js';

const CHECK_NUMBER_PATTERN = /^pt(\d+)$/i;

function checkNumber(check: PublicCheck, index: number): number {
  const match = CHECK_NUMBER_PATTERN.exec(check.id);
  return match === null ? index + 1 : Number(match[1]);
}

function maskCheck(
  check: PublicCheck,
  index: number,
  acceptance: readonly ProblemUnit[] | null,
  revealed: ReadonlySet<string>,
): PublicCheckView {
  if (acceptance === null) {
    return { ...check, unitId: null, revealed: true };
  }
  const number = checkNumber(check, index);
  const unitId = acceptance[number - 1]?.id ?? null;
  if (unitId !== null && revealed.has(unitId)) {
    return { ...check, unitId, revealed: true };
  }
  return { ...check, criterion: `공개 기준 ${String(number)}`, title: '', message: null, unitId, revealed: false };
}

export function maskPublicCheckReport(
  report: PublicCheckReport,
  acceptance: readonly ProblemUnit[] | null,
  revealed: ReadonlySet<string>,
): PublicCheckReportView {
  return { ...report, checks: report.checks.map((check, index) => maskCheck(check, index, acceptance, revealed)) };
}

export function isPublicCheckReport(value: unknown): value is PublicCheckReport {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const checks = asRecord(value).checks;
  return Array.isArray(checks) && asArray(checks).every((item) => typeof asRecord(item).id === 'string');
}
