export const EDITABLE_ROOT = 'src/';

const HIDDEN_PREFIXES = ['node_modules/', 'dist/', '.vite/', 'coverage/', 'src/__grading__/', 'src/__public__/'];

export function isSafeRelativePath(path: string): boolean {
  if (path === '' || path.startsWith('/') || path.includes('\\') || path.includes('\0')) {
    return false;
  }
  return path.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..');
}

export function isHiddenWorkspacePath(path: string): boolean {
  return HIDDEN_PREFIXES.some((prefix) => path.startsWith(prefix) || `${path}/` === prefix);
}

export function isEditableWorkspacePath(path: string, lockedFiles: readonly string[]): boolean {
  return (
    isSafeRelativePath(path) &&
    path.startsWith(EDITABLE_ROOT) &&
    !lockedFiles.includes(path) &&
    !isHiddenWorkspacePath(path)
  );
}

export function isReadableSourcePath(path: string): boolean {
  return isSafeRelativePath(path) && path.startsWith(EDITABLE_ROOT) && !isHiddenWorkspacePath(path);
}

export function isMutableWorkspacePath(path: string, lockedFiles: readonly string[]): boolean {
  return isEditableWorkspacePath(path, lockedFiles) && !lockedFiles.some((locked) => locked.startsWith(`${path}/`));
}

export function isInside(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}/`);
}
