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

export const TERMINAL_HELP = [
  '사용할 수 있는 명령 (응시 컨테이너 · 네트워크 차단):',
  '  npm run typecheck       tsc --noEmit',
  '  npx tsc --noEmit        tsc --noEmit',
  '  npm test                vitest run (전체)',
  '  npx vitest run <파일>   테스트 파일 하나만 (예: npx vitest run src/App.test.tsx)',
  '  npm run build           tsc + vite build',
  '  clear                   화면 지우기',
].join('\n');

const TEST_FILE_PATTERN = /^src\/[\w./-]+\.(test|spec)\.tsx?$/;

const FIXED_COMMANDS: Record<string, TerminalCommand> = {
  'npm run typecheck': { argv: ['npx', 'tsc', '--noEmit', '--pretty', 'false'], notice: null },
  'npx tsc --noEmit': { argv: ['npx', 'tsc', '--noEmit', '--pretty', 'false'], notice: null },
  'npm test': { argv: ['npx', 'vitest', 'run', '--reporter=verbose'], notice: null },
  'npm run test': { argv: ['npx', 'vitest', 'run', '--reporter=verbose'], notice: null },
  'npx vitest run': { argv: ['npx', 'vitest', 'run'], notice: null },
  'npm run build': { argv: ['npm', 'run', 'build'], notice: null },
};

export function parseTerminalCommand(input: string): TerminalCommand | null {
  const normalized = input.trim().split(/\s+/).join(' ');
  const fixed = FIXED_COMMANDS[normalized];
  if (fixed !== undefined) {
    return fixed;
  }
  const prefix = 'npx vitest run ';
  const file = normalized.startsWith(prefix) ? normalized.slice(prefix.length) : '';
  if (TEST_FILE_PATTERN.test(file) && !file.includes('..')) {
    return { argv: ['npx', 'vitest', 'run', '--reporter=verbose', file], notice: null };
  }
  return null;
}
