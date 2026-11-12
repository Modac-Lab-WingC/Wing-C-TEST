import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@wing/ui/components/resizable';
import { useState, type ReactNode } from 'react';

import { AssistantPanel } from '@/features/exam/components/assistant-panel';
import { BottomPanel, type BottomTab } from '@/features/exam/components/bottom-panel';
import { EditorPane } from '@/features/exam/components/editor-pane';
import { ExamHeader, type AssistantLayout } from '@/features/exam/components/exam-header';
import { PreviewPanel } from '@/features/exam/components/preview-panel';
import { PublicCheckPanel } from '@/features/exam/components/public-check-panel';
import { QuestionPanel } from '@/features/exam/components/question-panel';
import { TerminalPanel } from '@/features/exam/components/terminal-panel';
import { useAutosave } from '@/features/exam/hooks/use-autosave';
import { useExamActions, type ExamActions } from '@/features/exam/hooks/use-exam-actions';
import { useExamSession } from '@/features/exam/hooks/use-exam-session';
import { usePreview, type PreviewState } from '@/features/exam/hooks/use-preview';
import { useTerminal, type TerminalState } from '@/features/exam/hooks/use-terminal';
import { useWorkspace, type WorkspaceState } from '@/features/exam/hooks/use-workspace';
import type { ExamSession, ExamStage } from '@/features/exam/types/exam';
import { isFinished } from '@/features/exam/utils/stage-labels';

const QUESTION_SIZE = '25%';
const ASSISTANT_SIZE = '25%';
const SIDE_MIN_SIZE = '15%';
const EDITOR_SIZE = '65%';
const RESULT_MIN_SIZE = '15%';

function WorkbenchNotice({ session, error }: { session: ExamSession; error: string | null }) {
  const { finishedAt } = session;
  return (
    <>
      {finishedAt !== null && (
        <p className="border-b bg-muted px-4 py-1.5 text-xs">
          최종 제출을 마쳤습니다 ({new Date(finishedAt).toLocaleString()}). 지금 화면은 읽기 전용입니다.
        </p>
      )}
      {error !== null && <p className="border-b bg-destructive/10 px-4 py-1.5 text-xs text-destructive">{error}</p>}
    </>
  );
}

function assistantPanel(session: ExamSession, workspace: WorkspaceState, reload: () => void): ReactNode {
  return (
    <AssistantPanel
      session={session}
      activeFile={workspace.activePath}
      beforeSend={workspace.saveAll}
      onEdits={workspace.applyEdits}
      onSessionChanged={reload}
    />
  );
}

function bottomPanels(
  session: ExamSession,
  actions: ExamActions,
  terminal: TerminalState,
  preview: PreviewState,
): Record<BottomTab, ReactNode> {
  return {
    results: (
      <PublicCheckPanel
        result={actions.result ?? session.lastCheck}
        running={actions.running}
        finished={isFinished(session)}
      />
    ),
    terminal: <TerminalPanel terminal={terminal} />,
    preview: <PreviewPanel preview={preview} />,
  };
}

export function ExamWorkbench({ sessionId }: { sessionId: string }) {
  const { session, error, reload } = useExamSession(sessionId);
  const workspace = useWorkspace(sessionId);
  const terminal = useTerminal(sessionId, workspace.saveAll);
  const [bottomTab, setBottomTab] = useState<BottomTab>('results');
  const actions = useExamActions(sessionId, workspace, reload);
  const preview = usePreview(sessionId, workspace.saveAll);
  const [layout, setLayout] = useState<AssistantLayout>('integrated');
  const [viewStage, setViewStage] = useState<ExamStage | null>(null);
  useAutosave(workspace);

  if (session === null) {
    return <p className="p-6 text-sm text-muted-foreground">{error ?? '응시 화면을 불러오는 중…'}</p>;
  }

  const assistant = assistantPanel(session, workspace, reload);
  const stage = viewStage ?? session.stage;

  return (
    <div className="flex h-full flex-col">
      <ExamHeader
        session={session}
        stage={stage}
        layout={layout}
        busy={actions.running !== null || terminal.running !== null}
        onLayoutChange={setLayout}
        onSave={() => void actions.save()}
        onRunTests={() => {
          setBottomTab('results');
          void actions.test();
        }}
        onSubmit={() => {
          setBottomTab('results');
          setViewStage(null);
          void actions.submit(stage);
        }}
      />
      <WorkbenchNotice session={session} error={actions.error ?? workspace.error} />
      <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
        <ResizablePanel defaultSize={QUESTION_SIZE} minSize={SIDE_MIN_SIZE}>
          <QuestionPanel
            session={session}
            stage={stage}
            onStageChange={setViewStage}
            onChanged={reload}
            assistantTab={layout === 'tab' ? assistant : null}
          />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={EDITOR_SIZE}>
              <EditorPane sessionId={sessionId} workspace={workspace} readOnly={isFinished(session)} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel minSize={RESULT_MIN_SIZE}>
              <BottomPanel
                value={bottomTab}
                onValueChange={setBottomTab}
                panels={bottomPanels(session, actions, terminal, preview)}
                status={actions.running}
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
        {layout === 'integrated' && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={ASSISTANT_SIZE} minSize={SIDE_MIN_SIZE}>
              {assistant}
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  );
}
