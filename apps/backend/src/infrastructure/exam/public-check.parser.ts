import type { PublicCheck, PublicCheckReport } from '#domain/model/exam/test-report.js';
import { type JsonObject, asArray, asRecord, asString } from '#domain/model/common/json-value.js';

import type { JunitSuite } from './junit-report.parser.js';

const PUBLIC_FOLDER = '/src/__public__/';
const CASE_ID_PATTERN = /^(pt\d+)\s*/;

function caseMessages(result: unknown): Map<string, string> {
  const messages = new Map<string, string>();
  for (const value of asArray(asRecord(result).cases)) {
    const item = asRecord(value);
    if (item.kind === 'public' && typeof item.message === 'string' && item.message !== '') {
      messages.set(asString(item.id), item.message);
    }
  }
  return messages;
}

function toCheck(file: JsonObject, messages: Map<string, string>): PublicCheck {
  const assertions = asArray(file.assertionResults).map(asRecord);
  const first = assertions[0] ?? {};
  const ancestor = asString(asArray(first.ancestorTitles)[0]);
  const id = CASE_ID_PATTERN.exec(ancestor)?.[1] ?? '';
  const passed = assertions.length > 0 && assertions.every((item) => item.status === 'passed');
  const durationMs = assertions.reduce((sum, item) => sum + (typeof item.duration === 'number' ? item.duration : 0), 0);
  return {
    id,
    criterion: ancestor.replace(CASE_ID_PATTERN, ''),
    title: asString(first.title),
    passed,
    durationMs: Math.round(durationMs),
    message: passed ? null : (messages.get(id) ?? null),
  };
}

function reportOf(result: unknown, checks: PublicCheck[]): PublicCheckReport {
  const record = asRecord(result);
  return {
    setup: asString(record.setup) || 'unknown',
    seconds: typeof record.seconds === 'number' ? record.seconds : 0,
    checks: checks.sort((a, b) => a.id.localeCompare(b.id)),
    hiddenTotal: asArray(record.cases).filter((item) => asRecord(item).kind === 'hidden').length,
  };
}

export function parsePublicChecks(report: unknown, result: unknown): PublicCheckReport {
  const files = asArray(asRecord(report).testResults)
    .map(asRecord)
    .filter((file) => asString(file.name).includes(PUBLIC_FOLDER));
  const messages = caseMessages(result);
  return reportOf(
    result,
    files.map((file) => toCheck(file, messages)),
  );
}

function toJunitCheck(suite: JunitSuite, id: string, messages: Map<string, string>): PublicCheck {
  const passed = suite.cases.length > 0 && suite.cases.every((item) => item.status === 'passed');
  const failure = suite.cases.find((item) => item.failureMessage !== null)?.failureMessage ?? null;
  return {
    id,
    criterion: suite.name.replace(CASE_ID_PATTERN, ''),
    title: suite.cases[0]?.name ?? '',
    passed,
    durationMs: suite.cases.reduce((sum, item) => sum + item.durationMs, 0),
    message: passed ? null : (messages.get(id) ?? failure),
  };
}

export function parseJunitPublicChecks(suites: readonly JunitSuite[], result: unknown): PublicCheckReport {
  const messages = caseMessages(result);
  const checks = suites.flatMap((suite) => {
    const id = CASE_ID_PATTERN.exec(suite.name)?.[1];
    return id === undefined ? [] : [toJunitCheck(suite, id, messages)];
  });
  return reportOf(result, checks);
}

function caseNumber(id: string, index: number): number {
  const match = /^pt(\d+)$/i.exec(id);
  return match === null ? index + 1 : Number(match[1]);
}

export function parseResultCasePublicChecks(result: unknown): PublicCheckReport {
  const publicCases = asArray(asRecord(result).cases)
    .map(asRecord)
    .filter((item) => item.kind === 'public' && asString(item.id) !== '');
  const checks = publicCases.map((item, index) => {
    const passed = item.passed === true;
    return {
      id: asString(item.id),
      criterion: `공개 기준 ${String(caseNumber(asString(item.id), index))}`,
      title: '',
      passed,
      durationMs: 0,
      message: passed ? null : asString(item.message) || null,
    };
  });
  return reportOf(result, checks);
}
