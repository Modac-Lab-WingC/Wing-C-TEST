type DiffKind = 'same' | 'added' | 'removed';

interface DiffLine {
  readonly kind: DiffKind;
  readonly text: string;
  readonly oldNumber: number;
  readonly newNumber: number;
}

interface Hunk {
  readonly start: number;
  readonly end: number;
}

const CONTEXT_LINES = 3;
const MAX_TABLE_CELLS = 4_000_000;
const LINE_BREAK = /\r?\n/u;
const PREFIXES: Readonly<Record<DiffKind, string>> = { same: '  ', added: '+ ', removed: '- ' };

function splitLines(text: string): string[] {
  return text === '' ? [] : text.split(LINE_BREAK);
}

function commonPrefix(before: readonly string[], after: readonly string[]): number {
  let length = 0;
  while (length < before.length && length < after.length && before[length] === after[length]) {
    length += 1;
  }
  return length;
}

function commonSuffix(before: readonly string[], after: readonly string[], prefix: number): number {
  let length = 0;
  while (
    length < before.length - prefix &&
    length < after.length - prefix &&
    before[before.length - 1 - length] === after[after.length - 1 - length]
  ) {
    length += 1;
  }
  return length;
}

function suffixTable(before: readonly string[], after: readonly string[]): Uint32Array {
  const width = after.length + 1;
  const table = new Uint32Array((before.length + 1) * width);
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      table[i * width + j] =
        before[i] === after[j]
          ? (table[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(table[(i + 1) * width + j] ?? 0, table[i * width + j + 1] ?? 0);
    }
  }
  return table;
}

interface DiffInput {
  readonly table: Uint32Array;
  readonly before: readonly string[];
  readonly after: readonly string[];
}

function nextKind({ table, before, after }: DiffInput, i: number, j: number): DiffKind {
  if (i >= before.length) {
    return 'added';
  }
  if (j >= after.length) {
    return 'removed';
  }
  if (before[i] === after[j]) {
    return 'same';
  }
  const width = after.length + 1;
  return (table[(i + 1) * width + j] ?? 0) >= (table[i * width + j + 1] ?? 0) ? 'removed' : 'added';
}

function middleKinds(before: readonly string[], after: readonly string[]): DiffKind[] {
  if (before.length * after.length > MAX_TABLE_CELLS) {
    return [...before.map((): DiffKind => 'removed'), ...after.map((): DiffKind => 'added')];
  }
  const input: DiffInput = { table: suffixTable(before, after), before, after };
  const kinds: DiffKind[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    const kind = nextKind(input, i, j);
    kinds.push(kind);
    i += kind === 'added' ? 0 : 1;
    j += kind === 'removed' ? 0 : 1;
  }
  return kinds;
}

function toLines(kinds: readonly DiffKind[], before: readonly string[], after: readonly string[]): DiffLine[] {
  const lines: DiffLine[] = [];
  let oldIndex = 0;
  let newIndex = 0;
  for (const kind of kinds) {
    const text = kind === 'added' ? (after[newIndex] ?? '') : (before[oldIndex] ?? '');
    lines.push({ kind, text, oldNumber: oldIndex + 1, newNumber: newIndex + 1 });
    oldIndex += kind === 'added' ? 0 : 1;
    newIndex += kind === 'removed' ? 0 : 1;
  }
  return lines;
}

function diffLines(beforeText: string, afterText: string): DiffLine[] {
  const before = splitLines(beforeText);
  const after = splitLines(afterText);
  const prefix = commonPrefix(before, after);
  const suffix = commonSuffix(before, after, prefix);
  const middle = middleKinds(before.slice(prefix, before.length - suffix), after.slice(prefix, after.length - suffix));
  const same = (count: number): DiffKind[] => Array.from({ length: count }, (): DiffKind => 'same');
  return toLines([...same(prefix), ...middle, ...same(suffix)], before, after);
}

function hunksOf(lines: readonly DiffLine[]): Hunk[] {
  const hunks: Hunk[] = [];
  lines.forEach((line, index) => {
    if (line.kind === 'same') {
      return;
    }
    const start = Math.max(0, index - CONTEXT_LINES);
    const end = Math.min(lines.length, index + CONTEXT_LINES + 1);
    const last = hunks.at(-1);
    if (last !== undefined && start <= last.end) {
      hunks[hunks.length - 1] = { start: last.start, end: Math.max(last.end, end) };
    } else {
      hunks.push({ start, end });
    }
  });
  return hunks;
}

function renderHunk(lines: readonly DiffLine[], hunk: Hunk): string {
  const first = lines[hunk.start];
  const header = `@@ 시작 코드 ${String(first?.oldNumber ?? 1)}번째 줄 / 최종 코드 ${String(first?.newNumber ?? 1)}번째 줄`;
  const body = lines.slice(hunk.start, hunk.end).map((line) => `${PREFIXES[line.kind]}${line.text}`);
  return [header, ...body].join('\n');
}

export function unifiedDiff(beforeText: string, afterText: string): string {
  const lines = diffLines(beforeText, afterText);
  return hunksOf(lines)
    .map((hunk) => renderHunk(lines, hunk))
    .join('\n');
}
