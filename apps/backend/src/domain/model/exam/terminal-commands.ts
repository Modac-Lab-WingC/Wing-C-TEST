import type { WorkspaceProfile } from '#domain/entity/exam/exam-package.entity.js';

export interface TerminalCommand {
  readonly argv: readonly string[];
  readonly notice: string | null;
}

export interface TerminalResult {
  readonly command: string;
  readonly exitCode: number;
  readonly output: string;
  readonly durationMs: number;
}

interface AllowedCommand {
  readonly input: string;
  readonly isTest: boolean;
  readonly description: string;
  readonly argv: readonly string[];
  readonly aliases: readonly string[];
}

export interface TerminalAllowlist {
  readonly commands: readonly AllowedCommand[];
  readonly testFile: boolean;
}

const SAFE_TOKEN = /^[\w@%+=:,./-]+$/;
const TEST_FILE_PATTERN = /^src\/[\w./-]+\.(test|spec)\.[jt]sx?$/;
const VITEST_TEST_COMMAND = /^(npm (run )?test|npx vitest( run)?)$/;
const VITEST_ARGV = ['npx', 'vitest', 'run', '--reporter=verbose'];
const TEST_FILE_PREFIX = 'npx vitest run ';
const WIDE_CHARS = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/g;
const TEST_FILE_USAGE = 'npx vitest run <파일>';

function normalize(input: string): string {
  return input.trim().split(/\s+/).join(' ');
}

function toArgv(command: string): string[] | null {
  const tokens = normalize(command).split(' ');
  return tokens[0] !== '' && tokens.every((token) => SAFE_TOKEN.test(token)) ? tokens : null;
}

function isVitestTest(profile: WorkspaceProfile): boolean {
  const test = profile.commands.test;
  return profile.kind === 'frontend' && test !== null && VITEST_TEST_COMMAND.test(normalize(test));
}

function compileArgv(argv: readonly string[]): readonly string[] {
  const isTsc = argv[0] === 'npx' && argv[1] === 'tsc';
  return isTsc && !argv.includes('--pretty') ? [...argv, '--pretty', 'false'] : argv;
}

function allowed(
  command: string | null,
  description: string,
  isTest: boolean,
  shape: (argv: readonly string[]) => { argv: readonly string[]; aliases: readonly string[] },
): AllowedCommand[] {
  const argv = command === null ? null : toArgv(command);
  return argv === null ? [] : [{ input: argv.join(' '), description, isTest, ...shape(argv) }];
}

export function buildTerminalAllowlist(profile: WorkspaceProfile): TerminalAllowlist {
  const vitest = isVitestTest(profile);
  const { build, test, testCompile } = profile.commands;
  const compile = allowed(testCompile, '컴파일·타입 검사', false, (argv) => ({
    argv: compileArgv(argv),
    aliases: argv.includes('tsc') ? ['npm run typecheck'] : [],
  }));
  const tests = allowed(test, '전체 테스트', true, (argv) =>
    vitest ? { argv: VITEST_ARGV, aliases: ['npm test', 'npm run test', 'npx vitest run'] } : { argv, aliases: [] },
  );
  const builds = allowed(build, '빌드', false, (argv) => ({ argv, aliases: [] }));
  return { commands: [...compile, ...tests, ...builds], testFile: vitest };
}

function helpRows(allowlist: TerminalAllowlist): Array<[string, string]> {
  const testFile: Array<[string, string]> = allowlist.testFile
    ? [[TEST_FILE_USAGE, '테스트 파일 하나만 (예: npx vitest run src/App.test.tsx)']]
    : [];
  const rows = allowlist.commands.flatMap((command): Array<[string, string]> => [
    [command.input, command.description],
    ...(command.isTest ? testFile : []),
  ]);
  return [...rows, ['help', '이 도움말'], ['clear', '화면 지우기']];
}

function displayWidth(text: string): number {
  return text.length + (text.match(WIDE_CHARS) ?? []).length;
}

export function terminalCommandList(allowlist: TerminalAllowlist): string[] {
  return helpRows(allowlist).map(([command]) => command);
}

export function terminalHelp(allowlist: TerminalAllowlist): string {
  const rows = helpRows(allowlist);
  const width = Math.max(...rows.map(([command]) => displayWidth(command))) + 2;
  const lines = rows.map(([command, description]) => {
    const padding = ' '.repeat(width - displayWidth(command));
    return `  ${command}${padding}${description}`;
  });
  return ['사용할 수 있는 명령 (응시 컨테이너 · 네트워크 차단):', ...lines].join('\n');
}

function parseTestFile(allowlist: TerminalAllowlist, normalized: string): TerminalCommand | null {
  const file = normalized.startsWith(TEST_FILE_PREFIX) ? normalized.slice(TEST_FILE_PREFIX.length) : '';
  if (!allowlist.testFile || !TEST_FILE_PATTERN.test(file) || file.includes('..')) {
    return null;
  }
  return { argv: [...VITEST_ARGV, file], notice: null };
}

export function parseTerminalCommand(allowlist: TerminalAllowlist, input: string): TerminalCommand | null {
  const normalized = normalize(input);
  const match = allowlist.commands.find(
    (command) => command.input === normalized || command.aliases.includes(normalized),
  );
  return match === undefined ? parseTestFile(allowlist, normalized) : { argv: match.argv, notice: null };
}
