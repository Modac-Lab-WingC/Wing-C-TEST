import type { TestCaseReport, TestStatus } from '#domain/model/exam/test-report.js';

export interface JunitCase {
  readonly name: string;
  readonly className: string;
  readonly durationMs: number;
  readonly status: TestStatus;
  readonly failureMessage: string | null;
}

export interface JunitSuite {
  readonly name: string;
  readonly cases: readonly JunitCase[];
}

const SUITE_PATTERN = /<testsuite\b([^>]*)>([\s\S]*?)<\/testsuite>/g;
const CASE_PATTERN = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
const ATTRIBUTE_PATTERN = /([\w:-]+)="([^"]*)"/g;
const FAILURE_PATTERN = /<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/;
const SKIPPED_PATTERN = /<skipped\b/;
const MAX_MESSAGE_LENGTH = 1200;
const MS_PER_SECOND = 1000;
const ENTITIES: Readonly<Record<string, string>> = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };

function decode(text: string): string {
  return text.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (match: string, code: string) => {
    if (code.startsWith('#x')) {
      return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    }
    if (code.startsWith('#')) {
      return String.fromCodePoint(Number(code.slice(1)));
    }
    return ENTITIES[code] ?? match;
  });
}

function attributesOf(text: string): Map<string, string> {
  return new Map([...text.matchAll(ATTRIBUTE_PATTERN)].map((match) => [match[1] ?? '', decode(match[2] ?? '')]));
}

function failureOf(body: string): string | null {
  const failure = FAILURE_PATTERN.exec(body);
  if (failure === null) {
    return null;
  }
  const message = attributesOf(failure[2] ?? '').get('message') ?? decode(failure[3] ?? '');
  return message.trim().slice(0, MAX_MESSAGE_LENGTH) || '실패';
}

function toCase(match: RegExpMatchArray): JunitCase {
  const attributes = attributesOf(match[1] ?? '');
  const body = match[2] ?? '';
  const failureMessage = failureOf(body);
  let status: TestStatus = 'passed';
  if (failureMessage !== null) {
    status = 'failed';
  } else if (SKIPPED_PATTERN.test(body)) {
    status = 'skipped';
  }
  return {
    name: attributes.get('name') ?? '',
    className: attributes.get('classname') ?? '',
    durationMs: Math.round(Number(attributes.get('time') ?? '0') * MS_PER_SECOND) || 0,
    status,
    failureMessage,
  };
}

export function parseJunitSuites(xml: string): JunitSuite[] {
  return [...xml.matchAll(SUITE_PATTERN)].map((suite) => ({
    name: attributesOf(suite[1] ?? '').get('name') ?? '',
    cases: [...(suite[2] ?? '').matchAll(CASE_PATTERN)].map(toCase),
  }));
}

function sourcePathOf(className: string): string {
  return className === '' ? '' : `src/test/java/${className.split('.').join('/')}.java`;
}

export function junitTestCases(suites: readonly JunitSuite[]): TestCaseReport[] {
  return suites.flatMap((suite) =>
    suite.cases.map((item) => ({
      file: sourcePathOf(item.className),
      name: item.name,
      status: item.status,
      durationMs: item.durationMs,
      failureMessage: item.failureMessage,
    })),
  );
}
