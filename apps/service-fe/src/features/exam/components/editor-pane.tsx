import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@wing/ui/components/resizable';
import { cn } from '@wing/ui/lib/utils';
import { Lock, X } from 'lucide-react';

import { FileExplorer } from '@/features/exam/components/file-explorer';
import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';
import { fileName, folderOf } from '@/features/exam/utils/file-tree';
import { useIdeTheme } from '@/shared/hooks/use-ide-theme';
import { CodeEditor } from '@/shared/ui/code-editor';

const TREE_DEFAULT_SIZE = '22%';
const TREE_MIN_SIZE = '12%';

function EditorTabs({ workspace }: { workspace: WorkspaceState }) {
  return (
    <div className="flex h-9 shrink-0 items-stretch overflow-x-auto border-b bg-muted/40">
      {workspace.tabs.map((path) => (
        <div
          key={path}
          className={cn(
            'flex items-center gap-1 border-r px-3 text-xs',
            workspace.activePath === path ? 'bg-background font-medium' : 'text-muted-foreground',
          )}
        >
          <button type="button" className="flex items-center gap-1" onClick={() => void workspace.open(path)}>
            {fileName(path)}
            {workspace.isDirty(path) && <span className="text-primary">●</span>}
          </button>
          <button
            type="button"
            aria-label={`${fileName(path)} 닫기`}
            className="rounded p-0.5 hover:bg-muted"
            onClick={() => {
              workspace.close(path);
            }}
          >
            <X className="size-3" />
          </button>
        </div>
      ))}
    </div>
  );
}

function ActiveEditor({ workspace, readOnly }: { workspace: WorkspaceState; readOnly: boolean }) {
  const { theme } = useIdeTheme();
  const path = workspace.activePath;
  const buffer = path === null ? undefined : workspace.buffers[path];
  if (path === null || buffer === undefined) {
    return <p className="p-6 text-sm text-muted-foreground">왼쪽 파일 목록에서 파일을 여세요.</p>;
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 shrink-0 items-center gap-2 border-b px-3 text-xs text-muted-foreground">
        <span>{folderOf(path) === '' ? '/' : `${folderOf(path)} /`}</span>
        <span className="font-medium text-foreground">{fileName(path)}</span>
        {!buffer.editable && (
          <span className="ml-auto flex items-center gap-1">
            <Lock className="size-3" />
            읽기 전용
          </span>
        )}
      </div>
      <div className="min-h-0 flex-1">
        <CodeEditor
          path={path}
          value={buffer.content}
          readOnly={readOnly || !buffer.editable}
          theme={theme}
          onChange={(value) => {
            workspace.change(path, value);
          }}
        />
      </div>
    </div>
  );
}

interface EditorPaneProps {
  sessionId: string;
  workspace: WorkspaceState;
  readOnly: boolean;
}

export function EditorPane({ sessionId, workspace, readOnly }: EditorPaneProps) {
  return (
    <ResizablePanelGroup orientation="horizontal">
      <ResizablePanel defaultSize={TREE_DEFAULT_SIZE} minSize={TREE_MIN_SIZE}>
        <FileExplorer sessionId={sessionId} workspace={workspace} readOnly={readOnly} />
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel>
        <div className="flex h-full flex-col">
          <EditorTabs workspace={workspace} />
          <div className="min-h-0 flex-1">
            <ActiveEditor workspace={workspace} readOnly={readOnly} />
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
