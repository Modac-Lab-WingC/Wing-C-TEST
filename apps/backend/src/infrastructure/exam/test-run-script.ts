import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import type { WorkspaceProfile } from '#domain/entity/exam/exam-package.entity.js';

import type { SourceLayout } from '#domain/model/exam/source-layout.js';
import type { TestCaseReport } from '#domain/model/exam/test-report.js';

import { type JunitSuite, parseJunitSuites } from './junit-report.parser.js';
import { readText } from './workspace-staging.js';

export const STRIP_TASK_DOCS = "find /workspace -maxdepth 1 -type f \\( -iname 'readme*' -o -iname '*.md' \\) -delete";
const WORKSPACE_DIR = '/workspace';
const INPUT_DIR = '/input';

function quoted(value: string): string {
  return `'${value.split("'").join("'\\''")}'`;
}

function replaceDirectory(directory: string): string {
  const name = directory.replace(/\/+$/, '');
  const target = quoted(`${WORKSPACE_DIR}/${name}`);
  const source = quoted(`${INPUT_DIR}/${name}`);
  return `rm -rf ${target} && mkdir -p ${source} && cp -a ${source} ${target}`;
}

function replaceRootFiles(layout: SourceLayout): string[] {
  if (layout.rootFiles.length === 0 && layout.rootExtensions.length === 0) {
    return [];
  }
  const starter = layout.rootFiles.map((file) => quoted(`${WORKSPACE_DIR}/${file}`));
  const removeStarter = starter.length > 0 ? [`rm -f ${starter.join(' ')}`] : [];
  return [...removeStarter, `find ${INPUT_DIR} -maxdepth 1 -type f -exec cp -a {} ${WORKSPACE_DIR}/ \\;`];
}

export function replaceSourceScript(layout: SourceLayout): string {
  return [STRIP_TASK_DOCS, ...layout.directories.map(replaceDirectory), ...replaceRootFiles(layout)].join(' && ');
}
export const JUNIT_OUT_DIR = 'junit';

function vitestScript(layout: SourceLayout): string {
  return [
    replaceSourceScript(layout),
    'npx tsc --noEmit --pretty false > /out/tsc.log 2>&1; echo $? > /out/tsc.code',
    'npx vitest run --reporter=json --outputFile=/out/vitest.json --reporter=default > /out/vitest.log 2>&1',
    'exit 0',
  ].join('; ');
}

const COLLECT_JUNIT_REPORTS = [
  "find /workspace -type f \\( -name 'TEST-*.xml' -o -name '*junit*.xml' \\)",
  "-not -path '*/node_modules/*'",
  `-exec cp {} /out/${JUNIT_OUT_DIR}/ \\; 2>/dev/null`,
].join(' ');
const PYTEST_JUNIT = `PYTEST_ADDOPTS="--junitxml=/out/${JUNIT_OUT_DIR}/pytest-junit.xml ` + '${PYTEST_ADDOPTS:-}"';
export const TEST_EXIT_CODE_FILE = 'test.code';

export type TestRunStyle = 'vitest' | 'junit';

export function testRunStyleOf(workspace: WorkspaceProfile): TestRunStyle {
  return workspace.kind === 'frontend' || workspace.commands.test === null ? 'vitest' : 'junit';
}

function commandScript(workspace: WorkspaceProfile, layout: SourceLayout): string {
  const compile = workspace.commands.testCompile ?? 'true';
  return [
    replaceSourceScript(layout),
    'cd /workspace',
    `mkdir -p /out/${JUNIT_OUT_DIR}`,
    `(${compile}) > /out/tsc.log 2>&1; echo $? > /out/tsc.code`,
    `(export ${PYTEST_JUNIT}; ${workspace.commands.test ?? 'true'}) > /out/vitest.log 2>&1; echo $? > /out/${TEST_EXIT_CODE_FILE}`,
    COLLECT_JUNIT_REPORTS,
    'exit 0',
  ].join('; ');
}

export function testRunScript(workspace: WorkspaceProfile, layout: SourceLayout): string {
  return testRunStyleOf(workspace) === 'vitest' ? vitestScript(layout) : commandScript(workspace, layout);
}

export async function readJunitDir(dir: string): Promise<JunitSuite[]> {
  let names: string[];
  try {
    names = (await readdir(dir)).filter((name) => name.endsWith('.xml')).sort();
  } catch {
    return [];
  }
  const texts = await Promise.all(names.map((name) => readText(join(dir, name))));
  return texts.flatMap(parseJunitSuites);
}

export function summaryCase(command: string, exitCodeText: string): TestCaseReport[] {
  const code = exitCodeText.trim();
  if (code === '') {
    return [];
  }
  return [
    {
      file: '',
      name: `전체 테스트 (${command})`,
      status: code === '0' ? 'passed' : 'failed',
      durationMs: 0,
      failureMessage: code === '0' ? null : `종료 코드 ${code} — 아래 로그를 확인하세요.`,
    },
  ];
}
