export interface ChangeFile {
  readonly path: string;
  readonly content: string;
}

export interface ModifiedFile {
  readonly path: string;
  readonly diff: string;
  readonly addedLines: number;
  readonly removedLines: number;
}

export interface WorkspaceChangeSummary {
  readonly added: readonly string[];
  readonly modified: readonly ModifiedFile[];
  readonly removed: readonly string[];
  readonly unchanged: readonly string[];
}

export function hasCandidateChanges(summary: WorkspaceChangeSummary): boolean {
  return summary.added.length + summary.modified.length + summary.removed.length > 0;
}

function sharedPrefix(before: readonly string[], after: readonly string[]): number {
  let index = 0;
  while (index < before.length && index < after.length && before[index] === after[index]) {
    index += 1;
  }
  return index;
}

function sharedSuffix(before: readonly string[], after: readonly string[], prefix: number): number {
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

function describeModification(path: string, before: string, after: string): ModifiedFile {
  const oldLines = before.split('\n');
  const newLines = after.split('\n');
  const prefix = sharedPrefix(oldLines, newLines);
  const suffix = sharedSuffix(oldLines, newLines, prefix);
  const removedLines = oldLines.slice(prefix, oldLines.length - suffix);
  const addedLines = newLines.slice(prefix, newLines.length - suffix);
  const diff = [...removedLines.map((line) => `- ${line}`), ...addedLines.map((line) => `+ ${line}`)].join('\n');
  return { path, diff, addedLines: addedLines.length, removedLines: removedLines.length };
}

export function summarizeWorkspaceChanges(
  starter: readonly ChangeFile[],
  final: readonly ChangeFile[],
): WorkspaceChangeSummary {
  const before = new Map(starter.map((file) => [file.path, file.content]));
  const after = new Map(final.map((file) => [file.path, file.content]));
  const added: string[] = [];
  const modified: ModifiedFile[] = [];
  const unchanged: string[] = [];
  for (const [path, content] of after) {
    const original = before.get(path);
    if (original === undefined) {
      added.push(path);
    } else if (original === content) {
      unchanged.push(path);
    } else {
      modified.push(describeModification(path, original, content));
    }
  }
  const removed = [...before.keys()].filter((path) => !after.has(path));
  return {
    added: added.sort(),
    modified: modified.sort((left, right) => left.path.localeCompare(right.path)),
    removed: removed.sort(),
    unchanged: unchanged.sort(),
  };
}
