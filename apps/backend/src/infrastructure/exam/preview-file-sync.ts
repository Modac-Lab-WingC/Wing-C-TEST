import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

export interface PreviewChanges {
  readonly changed: WorkspaceFile[];
  readonly removed: string[];
}

function sameContent(left: Uint8Array, right: Uint8Array): boolean {
  return left.length === right.length && left.every((byte, index) => byte === right[index]);
}

export function diffPreviewFiles(
  previous: ReadonlyMap<string, Uint8Array>,
  next: readonly WorkspaceFile[],
): PreviewChanges {
  const nextPaths = new Set(next.map((file) => file.path));
  return {
    changed: next.filter((file) => {
      const before = previous.get(file.path);
      return before === undefined || !sameContent(before, file.content);
    }),
    removed: [...previous.keys()].filter((path) => !nextPaths.has(path)),
  };
}

export function toContentMap(files: readonly WorkspaceFile[]): Map<string, Uint8Array> {
  return new Map(files.map((file) => [file.path, file.content]));
}
