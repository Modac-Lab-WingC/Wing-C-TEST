import { Button } from '@wing/ui/components/button';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@wing/ui/components/resizable';
import { LoaderCircle, MessageSquareText } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { AssistantPanel } from '@/features/exam/components/assistant-panel';
import { ApiPreviewPanel } from '@/features/exam/components/api-preview-panel';
import { BottomPanel, type BottomTab } from '@/features/exam/components/bottom-panel';
import { EditorPane } from '@/features/exam/components/editor-pane';
import { ExamHeader, type AssistantLayout } from '@/features/exam/components/exam-header';
import { PreviewPanel } from '@/features/exam/components/preview-panel';
import { PublicCheckPanel } from '@/features/exam/components/public-check-panel';
import { QuestionPanel } from '@/features/exam/components/question-panel';
import { ReflectionScreen } from '@/features/exam/components/reflection-screen';
import { TerminalPanel } from '@/features/exam/components/terminal-panel';
import { useAssistantPanelState } from '@/features/exam/hooks/use-assistant-panel-state';
import { useAutosave } from '@/features/exam/hooks/use-autosave';
import { useExamActions, type ExamActions } from '@/features/exam/hooks/use-exam-actions';
import { useExamSession } from '@/features/exam/hooks/use-exam-session';
import type { PreviewState } from '@/features/exam/hooks/use-preview';
import type { TerminalState } from '@/features/exam/hooks/use-terminal';
import { useWorkbenchTools } from '@/features/exam/hooks/use-workbench-tools';
import { useWorkspace, type WorkspaceState } from '@/features/exam/hooks/use-workspace';
import type { ExamSession, ExamStage } from '@/features/exam/types/exam';
import { apiEndpointsOf } from '@/features/exam/utils/api-endpoints';
import { isFinished, isLocked, isStageOneGrading } from '@/features/exam/utils/stage-labels';

const QUESTION_SIZE = '25%';
const ASSISTANT_SIZE = '25%';
const SIDE_MIN_SIZE = '15%';
const EDITOR_SIZE = '65%';
const RESULT_MIN_SIZE = '15%';

const GRADING_NOTICE =
  '1단계를 제출했습니다. 채점 중입니다… 채점이 끝나면 자동으로 다음 단계로 넘어갑니다. 그동안 코드는 고칠 수 없습니다.';

interface WorkbenchNoticeProps {
  finished: boolean;
  grading: boolean;
  error: string | null;
  notice: string | null;
}

function WorkbenchNotice({ finished, grading, error, notice }: WorkbenchNoticeProps) {
  return (
    <>
      {grading && (
        <p role="status" className="flex items-center gap-2 border-b bg-primary/10 px-4 py-1.5 text-xs">
          <LoaderCircle className="size-3.5 animate-spin" />
          {GRADING_NOTICE}
        </p>
      )}
      {notice !== null && !finished && (
        <p role="status" className="border-b bg-muted px-4 py-1.5 text-xs">
          {notice}
        </p>
      )}
      {error !== null && <p className="border-b bg-destructive/10 px-4 py-1.5 text-xs text-destructive">{error}</p>}
    </>
  );
}

function SubmittedCodeBar({ finishedAt, onOpenReflection }: { finishedAt: string; onOpenReflection: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b bg-muted px-4 py-1.5 text-xs">
      <span>최종 제출을 마쳤습니다 ({new Date(finishedAt).toLocaleString()}). 지금 화면은 읽기 전용입니다.</span>
      <Button size="xs" variant="outline" className="ml-auto" onClick={onOpenReflection}>
        <MessageSquareText data-icon="inline-start" />
        마무리 질문으로 돌아가기
      </Button>
    </div>
  );
}

function useAssistantPanel(session: ExamSession, workspace: WorkspaceState, reload: () => void): ReactNode {
  const state = useAssistantPanelState(
    {
      session,
      activeFile: workspace.activePath,
      beforeSend: workspace.saveAll,
      onEdits: workspace.applyEdits,
    },
    reload,
  );
  return <AssistantPanel session={session} state={state} />;
}

function previewPanel(session: ExamSession, preview: PreviewState): ReactNode {
  if (!session.workspace.preview) {
    return null;
  }
  if (session.workspace.kind !== 'backend') {
    return <PreviewPanel preview={preview} />;
  }
  return (
    <ApiPreviewPanel
      sessionId={session.id}
      preview={preview}
      endpoints={apiEndpointsOf(session.problem)}
      runCommand={session.workspace.terminalCommands.find((command) => command.includes('bootRun')) ?? null}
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
        problem={session.problem}
        running={actions.running}
        finished={isFinished(session)}
      />
    ),
    terminal: <TerminalPanel terminal={terminal} commands={session.workspace.terminalCommands} />,
    preview: previewPanel(session, preview),
  };
}

interface ExamIdeProps {
  sessionId: string;
  session: ExamSession;
  reload: () => void;
}

function ExamIde({ sessionId, session, reload }: ExamIdeProps) {
  const workspace = useWorkspace(sessionId, session.workspace.editableRoots);
  const [bottomTab, setBottomTab] = useState<BottomTab>('results');
  const actions = useExamActions(sessionId, workspace, reload);
  const { preview, terminal } = useWorkbenchTools(session, workspace.saveAll);
  const [layout, setLayout] = useState<AssistantLayout>('integrated');
  const [viewStage, setViewStage] = useState<ExamStage | null>(null);
  const autosave = useAutosave(workspace, actions.clearSaveError);
  const assistant = useAssistantPanel(session, workspace, reload);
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
          void actions.submit(stage, session.submittedStages);
        }}
      />
      <WorkbenchNotice
        finished={isFinished(session)}
        grading={isStageOneGrading(session)}
        error={actions.error ?? workspace.error ?? autosave.error}
        notice={actions.notice}
      />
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
              <EditorPane sessionId={sessionId} workspace={workspace} readOnly={isLocked(session)} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel minSize={RESULT_MIN_SIZE}>
              <BottomPanel
                value={bottomTab}
                onValueChange={setBottomTab}
                panels={bottomPanels(session, actions, terminal, preview)}
                status={actions.running}
                showPreview={session.workspace.preview}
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

export function ExamWorkbench({ sessionId }: { sessionId: string }) {
  const { session, error, reload } = useExamSession(sessionId);
  const [showSubmittedCode, setShowSubmittedCode] = useState(false);

  if (session === null) {
    return <p className="p-6 text-sm text-muted-foreground">{error ?? '응시 화면을 불러오는 중…'}</p>;
  }
  if (isFinished(session) && !showSubmittedCode) {
    return (
      <ReflectionScreen
        sessionId={sessionId}
        title={session.title}
        submittedAt={session.finishedAt}
        onShowCode={() => {
          setShowSubmittedCode(true);
        }}
      />
    );
  }
  return (
    <div className="flex h-full flex-col">
      {session.finishedAt !== null && (
        <SubmittedCodeBar
          finishedAt={session.finishedAt}
          onOpenReflection={() => {
            setShowSubmittedCode(false);
          }}
        />
      )}
      <div className="min-h-0 flex-1">
        <ExamIde sessionId={sessionId} session={session} reload={reload} />
      </div>
    </div>
  );
}
