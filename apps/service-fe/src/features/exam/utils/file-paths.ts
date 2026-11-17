import type { WorkspaceFileEntry } from '@/features/exam/types/exam';
import { fileName, folderOf } from '@/features/exam/utils/file-tree';

export function isInside(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}/`);
}

export function isFolder(files: WorkspaceFileEntry[], path: string): boolean {
  return files.some((entry) => entry.path.startsWith(`${path}/`));
}

export function editableFolders(editableRoots: readonly string[]): string[] {
  return editableRoots.filter((root) => root.endsWith('/')).map((root) => root.replace(/\/+$/, ''));
}

export function isInEditableFolder(path: string, folders: readonly string[]): boolean {
  return folders.some((folder) => isInside(path, folder));
}

export function joinPath(folder: string, name: string): string {
  return folder === '' ? name : `${folder}/${name}`;
}

export function targetFolder(files: WorkspaceFileEntry[], path: string | null, folders: readonly string[]): string {
  if (path === null || !isInEditableFolder(path, folders)) {
    return folders[0] ?? '';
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
  const direct = joinPath(folder, name);
  if (!pathExists(files, direct)) {
    return direct;
  }
  const { stem, extension } = splitName(name);
  let attempt = 1;
  let candidate = joinPath(folder, `${stem} copy${extension}`);
  while (pathExists(files, candidate)) {
    attempt += 1;
    candidate = joinPath(folder, `${stem} copy ${String(attempt)}${extension}`);
  }
  return candidate;
}

interface PromptedPath {
  folder: string;
  source: string;
  value: string;
}

export function promptTarget(prompt: PromptedPath | null): string | null {
  const name = prompt?.value.trim().replace(/^\/+|\/+$/g, '') ?? '';
  if (prompt === null || name === '') {
    return null;
  }
  const target = joinPath(prompt.folder, name);
  return target === prompt.source ? null : target;
}

export function isTakenPath(files: WorkspaceFileEntry[], target: string): boolean {
  return files.some((entry) => isInside(entry.path, target) || isInside(target, entry.path));
}

export function editableAreas(files: WorkspaceFileEntry[], folders: readonly string[]): string[] {
  const rootFiles = files.filter((entry) => entry.editable && !entry.path.includes('/'));
  return [...folders, ...rootFiles.map((entry) => entry.path)];
}
