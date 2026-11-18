import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import { unifiedDiff } from '#domain/model/scoring/line-diff.js';

export type FileChange = 'added' | 'modified' | 'deleted';

export interface ChangedFile {
  readonly path: string;
  readonly change: FileChange;
  readonly content: string;
  readonly diff: string;
}

function changeOf(file: SubmittedFile, starterByPath: ReadonlyMap<string, string>): ChangedFile[] {
  const original = starterByPath.get(file.path);
  if (original === undefined) {
    return [{ path: file.path, change: 'added', content: file.content, diff: unifiedDiff('', file.content) }];
  }
  const diff = unifiedDiff(original, file.content);
  return diff === '' ? [] : [{ path: file.path, change: 'modified', content: file.content, diff }];
}

export function diffSourceFiles(starter: readonly SubmittedFile[], final: readonly SubmittedFile[]): ChangedFile[] {
  const starterByPath = new Map(starter.map((file) => [file.path, file.content]));
  const finalPaths = new Set(final.map((file) => file.path));
  const updated = final.flatMap((file) => changeOf(file, starterByPath));
  const deleted = starter
    .filter((file) => !finalPaths.has(file.path))
    .map((file): ChangedFile => ({
      path: file.path,
      change: 'deleted',
      content: '',
      diff: unifiedDiff(file.content, ''),
    }));
  return [...updated, ...deleted].sort((left, right) => left.path.localeCompare(right.path));
}
