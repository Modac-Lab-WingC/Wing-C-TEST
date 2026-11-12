import type { WorkspaceFileEntry } from '@/features/exam/types/exam';

export interface FileTreeNode {
  name: string;
  path: string;
  editable: boolean;
  children: FileTreeNode[] | null;
}

function insert(nodes: FileTreeNode[], segments: string[], entry: WorkspaceFileEntry, prefix: string): void {
  const [head, ...rest] = segments;
  if (head === undefined) {
    return;
  }
  const path = prefix === '' ? head : `${prefix}/${head}`;
  if (rest.length === 0) {
    nodes.push({ name: head, path, editable: entry.editable, children: null });
    return;
  }
  let folder = nodes.find((node) => node.children !== null && node.name === head);
  if (folder === undefined) {
    folder = { name: head, path, editable: false, children: [] };
    nodes.push(folder);
  }
  insert(folder.children ?? [], rest, entry, path);
}

function sortNodes(nodes: FileTreeNode[]): FileTreeNode[] {
  return nodes
    .map((node) => (node.children === null ? node : { ...node, children: sortNodes(node.children) }))
    .sort((a, b) => {
      if ((a.children === null) !== (b.children === null)) {
        return a.children === null ? 1 : -1;
      }
      return a.name.localeCompare(b.name);
    });
}

export function buildFileTree(entries: WorkspaceFileEntry[]): FileTreeNode[] {
  const roots: FileTreeNode[] = [];
  for (const entry of entries) {
    insert(roots, entry.path.split('/'), entry, '');
  }
  return sortNodes(roots);
}

export function fileName(path: string): string {
  return path.split('/').pop() ?? path;
}

export function folderOf(path: string): string {
  const index = path.lastIndexOf('/');
  return index < 0 ? '' : path.slice(0, index);
}
