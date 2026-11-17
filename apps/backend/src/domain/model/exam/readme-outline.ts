export interface HeadingBlock {
  readonly title: string;
  readonly lines: readonly string[];
}

export interface HeadingSplit {
  readonly lead: readonly string[];
  readonly blocks: readonly HeadingBlock[];
}

const FENCE_PATTERN = /^\s{0,3}(```|~~~)/;

function headingPattern(level: number): RegExp {
  return new RegExp(`^#{${String(level)}}(?!#)\\s+(.*?)\\s*#*\\s*$`);
}

export function cleanHeading(value: string): string {
  return value.replace(/[`*_]/g, '').trim();
}

export function normalizeHeading(value: string): string {
  return cleanHeading(value).replace(/\s+/g, '').toLowerCase();
}

export function splitByHeading(lines: readonly string[], level: number): HeadingSplit {
  const pattern = headingPattern(level);
  const lead: string[] = [];
  const blocks: Array<{ title: string; lines: string[] }> = [];
  let inFence = false;
  for (const line of lines) {
    if (FENCE_PATTERN.test(line)) {
      inFence = !inFence;
    }
    const match = inFence ? null : pattern.exec(line);
    if (match !== null) {
      blocks.push({ title: cleanHeading(match[1] ?? ''), lines: [line] });
      continue;
    }
    const current = blocks.at(-1);
    if (current === undefined) {
      lead.push(line);
    } else {
      current.lines.push(line);
    }
  }
  return { lead, blocks };
}

export function joinTrimmed(lines: readonly string[]): string {
  return lines.join('\n').trim();
}

export function toLines(markdown: string): string[] {
  return markdown.replace(/\r\n?/g, '\n').split('\n');
}
