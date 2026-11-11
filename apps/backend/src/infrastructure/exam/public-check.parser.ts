import type { PublicCheck, PublicCheckReport } from '#domain/model/exam/test-report.js';
import { type JsonObject, asArray, asRecord, asString } from '#domain/model/common/json-value.js';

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

export function parsePublicChecks(report: unknown, result: unknown): PublicCheckReport {
  const record = asRecord(result);
  const files = asArray(asRecord(report).testResults)
    .map(asRecord)
    .filter((file) => asString(file.name).includes(PUBLIC_FOLDER));
  const messages = caseMessages(result);
  return {
    setup: asString(record.setup) || 'unknown',
    seconds: typeof record.seconds === 'number' ? record.seconds : 0,
    checks: files.map((file) => toCheck(file, messages)).sort((a, b) => a.id.localeCompare(b.id)),
    hiddenTotal: asArray(record.cases).filter((item) => asRecord(item).kind === 'hidden').length,
  };
}
