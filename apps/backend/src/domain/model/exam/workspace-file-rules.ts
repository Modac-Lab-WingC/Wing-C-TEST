import { isBuildManifestPath, isInSourceLayout, type SourceLayout } from './source-layout.js';

const HIDDEN_PREFIXES = [
  'node_modules/',
  'dist/',
  '.vite/',
  'coverage/',
  'build/',
  'target/',
  'out/',
  '.gradle/',
  '.m2/',
  '.venv/',
  'venv/',
  '.tox/',
  '.pytest_cache/',
  '.mypy_cache/',
  '.ruff_cache/',
  '.idea/',
  '.vscode/',
  'src/__grading__/',
  'src/__public__/',
];
const HIDDEN_SEGMENTS = ['__pycache__', '.DS_Store'];

export function isSafeRelativePath(path: string): boolean {
  if (path === '' || path.startsWith('/') || path.includes('\\') || path.includes('\0')) {
    return false;
  }
  return path.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..');
}

const ROOT_README_PATTERN = /^readme(\.[a-z]+)?$/i;

export function isHiddenWorkspacePath(path: string): boolean {
  return (
    ROOT_README_PATTERN.test(path) ||
    HIDDEN_PREFIXES.some((prefix) => path.startsWith(prefix) || `${path}/` === prefix) ||
    path.split('/').some((segment) => HIDDEN_SEGMENTS.includes(segment))
  );
}

export function isEditableWorkspacePath(path: string, lockedFiles: readonly string[], layout: SourceLayout): boolean {
  return isReadableSourcePath(path, layout) && !lockedFiles.includes(path) && !isBuildManifestPath(path);
}

export function isReadableSourcePath(path: string, layout: SourceLayout): boolean {
  return isSafeRelativePath(path) && isInSourceLayout(layout, path) && !isHiddenWorkspacePath(path);
}

export function isMutableWorkspacePath(path: string, lockedFiles: readonly string[], layout: SourceLayout): boolean {
  return (
    isEditableWorkspacePath(path, lockedFiles, layout) && !lockedFiles.some((locked) => locked.startsWith(`${path}/`))
  );
}

export function isInside(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}/`);
}

export function collidesWithExisting(existingFiles: readonly string[], path: string): boolean {
  return existingFiles.some((file) => isInside(file, path) || isInside(path, file));
}
