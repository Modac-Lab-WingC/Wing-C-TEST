import type { TestCaseReport, TestStatus } from '#domain/model/exam/test-report.js';
import { type JsonObject, asArray, asRecord } from '#domain/model/common/json-value.js';

const ESCAPE_CHAR_CODE = 27;
const ANSI_PATTERN = new RegExp(`${String.fromCharCode(ESCAPE_CHAR_CODE)}\\[[0-9;]*m`, 'g');
const MAX_MESSAGE_LENGTH = 1200;

function toStatus(value: unknown): TestStatus {
  if (value === 'passed' || value === 'failed') {
    return value;
  }
  return 'skipped';
}

export function stripAnsi(text: string): string {
  return text.replace(ANSI_PATTERN, '');
}

function toWorkspacePath(name: string): string {
  const index = name.indexOf('/workspace/');
  return index >= 0 ? name.slice(index + '/workspace/'.length) : name;
}

function toCase(file: string, value: unknown): TestCaseReport {
  const assertion = asRecord(value);
  const failures = asArray(assertion.failureMessages).filter((item): item is string => typeof item === 'string');
  const fullName = typeof assertion.fullName === 'string' ? assertion.fullName : '';
  return {
    file,
    name: fullName === '' ? String(assertion.title) : fullName,
    status: toStatus(assertion.status),
    durationMs: typeof assertion.duration === 'number' ? Math.round(assertion.duration) : 0,
    failureMessage: failures.length === 0 ? null : stripAnsi(failures.join('\n')).slice(0, MAX_MESSAGE_LENGTH),
  };
}

function fileFailure(file: string, result: JsonObject): TestCaseReport {
  const message = typeof result.message === 'string' ? result.message : '테스트 파일을 실행하지 못했습니다.';
  return { file, name: '(파일 실행 실패)', status: 'failed', durationMs: 0, failureMessage: stripAnsi(message) };
}

export function parseVitestReport(report: unknown): TestCaseReport[] {
  return asArray(asRecord(report).testResults).flatMap((value) => {
    const result = asRecord(value);
    const file = toWorkspacePath(typeof result.name === 'string' ? result.name : '');
    const assertions = asArray(result.assertionResults);
    if (assertions.length === 0 && result.status === 'failed') {
      return [fileFailure(file, result)];
    }
    return assertions.map((assertion) => toCase(file, assertion));
  });
}
