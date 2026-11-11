import { Button } from '@wing/ui/components/button';
import { ScrollArea } from '@wing/ui/components/scroll-area';
import { ClipboardPaste, FilePlus, RotateCcw, Undo2 } from 'lucide-react';
import type { KeyboardEvent } from 'react';

import { FileTree } from '@/features/exam/components/file-tree';
import { useFileOperations, type FileOperations } from '@/features/exam/hooks/use-file-operations';
import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';

type ShortcutAction = (operations: FileOperations, path: string) => void;

const MOD_SHORTCUTS: Record<string, ShortcutAction> = {
  c: (operations, path) => {
    operations.copy(path);
  },
  x: (operations, path) => {
    operations.cut(path);
  },
};

const renameAction: ShortcutAction = (operations, path) => {
  operations.startRename(path);
};

const removeAction: ShortcutAction = (operations, path) => void operations.remove(path);

const PLAIN_SHORTCUTS = new Map<string, ShortcutAction>([
  ['F2', renameAction],
  ['Enter', renameAction],
  ['Delete', removeAction],
  ['Backspace', removeAction],
]);

function shortcutFor(event: KeyboardEvent<HTMLDivElement>): ShortcutAction | undefined {
  const mod = event.metaKey || event.ctrlKey;
  if (mod && event.key === 'Backspace') {
    return removeAction;
  }
  return mod ? MOD_SHORTCUTS[event.key.toLowerCase()] : PLAIN_SHORTCUTS.get(event.key);
}

function useTreeShortcuts(operations: FileOperations) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    const mod = event.metaKey || event.ctrlKey;
    if (mod && !event.shiftKey && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      void operations.undo();
      return;
    }
    if (mod && event.key.toLowerCase() === 'v') {
      event.preventDefault();
      void operations.paste(operations.selected);
      return;
    }
    const action = shortcutFor(event);
    if (action !== undefined && operations.selected !== null) {
      event.preventDefault();
      action(operations, operations.selected);
    }
  };
}

function ExplorerToolbar({ operations }: { operations: FileOperations }) {
  return (
    <>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="새 파일"
        title="새 파일"
        onClick={() => operations.startCreate(operations.selected)}
      >
        <FilePlus />
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="붙여넣기"
        title="붙여넣기"
        disabled={operations.clipboard === null}
        onClick={() => void operations.paste(operations.selected)}
      >
        <ClipboardPaste />
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="되돌리기"
        title={operations.lastUndo === null ? '되돌릴 작업 없음' : `되돌리기 (⌘Z): ${operations.lastUndo}`}
        disabled={operations.lastUndo === null || operations.pending}
        onClick={() => void operations.undo()}
      >
        <Undo2 />
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="시작 코드로 초기화"
        title="시작 코드로 초기화 (작성한 코드가 모두 사라짐)"
        disabled={operations.pending}
        onClick={() => void operations.reset()}
      >
        <RotateCcw />
      </Button>
    </>
  );
}

interface FileExplorerProps {
  sessionId: string;
  workspace: WorkspaceState;
  readOnly: boolean;
}

export function FileExplorer({ sessionId, workspace, readOnly }: FileExplorerProps) {
  const operations = useFileOperations(sessionId, workspace);
  const onKeyDown = useTreeShortcuts(operations);
  return (
    <div className="flex h-full flex-col border-r">
      <div className="border-b px-2 py-1.5">
        <div className="flex h-6 items-center gap-0.5">
          <span className="mr-auto text-xs font-medium text-muted-foreground">파일</span>
          {readOnly ? (
            <span className="text-[11px] text-muted-foreground">읽기 전용</span>
          ) : (
            <ExplorerToolbar operations={operations} />
          )}
        </div>
        {operations.error !== null && operations.prompt === null && (
          <p className="pt-1 text-[11px] text-destructive">{operations.error}</p>
        )}
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div
          role="tree"
          aria-label="파일 목록"
          tabIndex={0}
          className="py-2 outline-none"
          onKeyDown={readOnly ? undefined : onKeyDown}
        >
          <FileTree
            files={workspace.files}
            activePath={workspace.activePath}
            operations={operations}
            readOnly={readOnly}
            onOpen={(path) => void workspace.open(path)}
          />
        </div>
      </ScrollArea>
    </div>
  );
}
