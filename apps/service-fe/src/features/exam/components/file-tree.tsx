import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@wing/ui/components/context-menu';
import { cn } from '@wing/ui/lib/utils';
import { ChevronDown, ChevronRight, FileCode, Folder, Lock } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { InlineNameInput } from '@/features/exam/components/inline-name-input';
import type { FileOperations } from '@/features/exam/hooks/use-file-operations';
import type { WorkspaceFileEntry } from '@/features/exam/types/exam';
import { isInEditableFolder, isInside } from '@/features/exam/utils/file-paths';
import { buildFileTree, type FileTreeNode } from '@/features/exam/utils/file-tree';

const INDENT_REM = 0.75;
const BASE_PADDING_REM = 0.5;

interface FileTreeProps {
  files: WorkspaceFileEntry[];
  activePath: string | null;
  operations: FileOperations;
  readOnly: boolean;
  onOpen: (path: string) => void;
}

interface NodeProps extends Omit<FileTreeProps, 'files'> {
  node: FileTreeNode;
  depth: number;
}

function isMutable(node: FileTreeNode, folders: readonly string[]): boolean {
  if (node.children === null) {
    return node.editable;
  }
  return isInEditableFolder(node.path, folders) && !folders.includes(node.path);
}

function NodeMenu({
  node,
  operations,
  readOnly,
  children,
}: {
  node: FileTreeNode;
  operations: FileOperations;
  readOnly: boolean;
  children: ReactNode;
}) {
  const mutable = isMutable(node, operations.editableFolders);
  if (readOnly) {
    return children;
  }
  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open) {
          operations.select(node.path);
        }
      }}
    >
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem onSelect={() => operations.startCreate(node.path)}>새 파일…</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem disabled={!mutable} onSelect={() => operations.cut(node.path)}>
          잘라내기<ContextMenuShortcut>⌘X</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => operations.copy(node.path)}>
          복사<ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem disabled={operations.clipboard === null} onSelect={() => void operations.paste(node.path)}>
          붙여넣기<ContextMenuShortcut>⌘V</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem disabled={!mutable} onSelect={() => operations.startRename(node.path)}>
          이름 바꾸기<ContextMenuShortcut>F2</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem variant="destructive" disabled={!mutable} onSelect={() => void operations.remove(node.path)}>
          삭제<ContextMenuShortcut>⌫</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

function rowClass(node: FileTreeNode, props: NodeProps): string {
  const cutting = props.operations.clipboard?.mode === 'cut' && props.operations.clipboard.path === node.path;
  return cn(
    'flex w-full items-center gap-1.5 py-1 pr-2 text-left text-xs hover:bg-muted',
    props.operations.selected === node.path && 'bg-accent',
    props.activePath === node.path && 'font-medium',
    cutting && 'opacity-50',
  );
}

function paddingOf(depth: number): number {
  return BASE_PADDING_REM + depth * INDENT_REM;
}

function FileRow(props: NodeProps) {
  const { node, depth, operations, onOpen } = props;
  return (
    <NodeMenu node={node} operations={operations} readOnly={props.readOnly}>
      <button
        type="button"
        style={{ paddingLeft: `${String(paddingOf(depth))}rem` }}
        className={rowClass(node, props)}
        onClick={() => {
          operations.select(node.path);
          onOpen(node.path);
        }}
      >
        <FileCode className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{node.name}</span>
        {!node.editable && <Lock className="ml-auto size-3 shrink-0 text-muted-foreground" />}
      </button>
    </NodeMenu>
  );
}

function FolderRow(props: NodeProps) {
  const { node, depth, operations } = props;
  const [open, setOpen] = useState(isInEditableFolder(node.path, operations.editableFolders));
  const prompt = operations.prompt;
  const creating = prompt?.kind === 'create' && isInside(prompt.folder, node.path);
  const expanded = open || creating;
  const Chevron = expanded ? ChevronDown : ChevronRight;
  return (
    <div>
      <NodeMenu node={node} operations={operations} readOnly={props.readOnly}>
        <button
          type="button"
          style={{ paddingLeft: `${String(paddingOf(depth))}rem` }}
          className={rowClass(node, props)}
          onClick={() => {
            operations.select(node.path);
            setOpen(!expanded);
          }}
        >
          <Chevron className="size-3.5 shrink-0" />
          <Folder className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{node.name}</span>
        </button>
      </NodeMenu>
      {prompt?.kind === 'create' && prompt.folder === node.path && (
        <InlineNameInput operations={operations} paddingRem={paddingOf(depth + 1)} />
      )}
      {expanded &&
        node.children?.map((child) => <TreeNode key={child.path} {...props} node={child} depth={depth + 1} />)}
    </div>
  );
}

function TreeNode(props: NodeProps) {
  const prompt = props.operations.prompt;
  if (prompt?.kind === 'rename' && prompt.source === props.node.path) {
    return <InlineNameInput operations={props.operations} paddingRem={paddingOf(props.depth)} />;
  }
  return props.node.children === null ? <FileRow {...props} /> : <FolderRow {...props} />;
}

export function FileTree({ files, ...rest }: FileTreeProps) {
  const prompt = rest.operations.prompt;
  return (
    <>
      {prompt?.kind === 'create' && prompt.folder === '' && (
        <InlineNameInput operations={rest.operations} paddingRem={paddingOf(0)} />
      )}
      {buildFileTree(files).map((node) => (
        <TreeNode key={node.path} {...rest} node={node} depth={0} />
      ))}
    </>
  );
}
