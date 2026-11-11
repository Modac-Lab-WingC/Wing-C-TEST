import type { WorkspaceFileEntry } from '@/features/exam/types/exam';
import { fileName, folderOf } from '@/features/exam/utils/file-tree';

export const EDITABLE_ROOT = 'src';

export function isInside(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}/`);
}

export function isFolder(files: WorkspaceFileEntry[], path: string): boolean {
  return files.some((entry) => entry.path.startsWith(`${path}/`));
}

export function targetFolder(files: WorkspaceFileEntry[], path: string | null): string {
  if (path === null || !isInside(path, EDITABLE_ROOT)) {
    return EDITABLE_ROOT;
  }
  return isFolder(files, path) ? path : folderOf(path);
}

function pathExists(files: WorkspaceFileEntry[], path: string): boolean {
  return files.some((entry) => isInside(entry.path, path));
}

function splitName(name: string): { stem: string; extension: string } {
  const dot = name.indexOf('.', 1);
  return dot < 0 ? { stem: name, extension: '' } : { stem: name.slice(0, dot), extension: name.slice(dot) };
}

export function uniqueCopyTarget(files: WorkspaceFileEntry[], source: string, folder: string): string {
  const name = fileName(source);
  const direct = `${folder}/${name}`;
  if (!pathExists(files, direct)) {
    return direct;
  }
  const { stem, extension } = splitName(name);
  let attempt = 1;
  let candidate = `${folder}/${stem} copy${extension}`;
  while (pathExists(files, candidate)) {
    attempt += 1;
    candidate = `${folder}/${stem} copy ${String(attempt)}${extension}`;
  }
  return candidate;
}
