import { Button } from '@wing/ui/components/button';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@wing/ui/components/resizable';
import { MessageSquareText } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { AssistantPanel } from '@/features/exam/components/assistant-panel';
import { BottomPanel, type BottomTab } from '@/features/exam/components/bottom-panel';
import { EditorPane } from '@/features/exam/components/editor-pane';
import { ExamHeader, type AssistantLayout } from '@/features/exam/components/exam-header';
import { PreviewPanel } from '@/features/exam/components/preview-panel';
import { PublicCheckPanel } from '@/features/exam/components/public-check-panel';
import { QuestionPanel } from '@/features/exam/components/question-panel';
import { ReflectionScreen } from '@/features/exam/components/reflection-screen';
import { TerminalPanel } from '@/features/exam/components/terminal-panel';
import { useAutosave } from '@/features/exam/hooks/use-autosave';
import { useExamActions, type ExamActions } from '@/features/exam/hooks/use-exam-actions';
import { useExamSession } from '@/features/exam/hooks/use-exam-session';
import { usePreview, type PreviewState } from '@/features/exam/hooks/use-preview';
import { useTerminal, type TerminalState } from '@/features/exam/hooks/use-terminal';
import { useWorkspace, type WorkspaceState } from '@/features/exam/hooks/use-workspace';
import type { ExamSession, ExamStage, ProblemDraft } from '@/features/exam/types/exam';
import { isFinished } from '@/features/exam/utils/stage-labels';

const QUESTION_SIZE = '25%';
const ASSISTANT_SIZE = '25%';
const SIDE_MIN_SIZE = '15%';
const EDITOR_SIZE = '65%';
const RESULT_MIN_SIZE = '15%';

interface WorkbenchNoticeProps {
  finished: boolean;
  error: string | null;
  notice: string | null;
}

function WorkbenchNotice({ finished, error, notice }: WorkbenchNoticeProps) {
  return (
    <>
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

interface AssistantPanelInput {
  session: ExamSession;
  workspace: WorkspaceState;
  reload: () => void;
  problemDraft: ProblemDraft | null;
}

function assistantPanel({ session, workspace, reload, problemDraft }: AssistantPanelInput): ReactNode {
  return (
    <AssistantPanel
      session={session}
      activeFile={workspace.activePath}
      beforeSend={workspace.saveAll}
      onEdits={workspace.applyEdits}
      onSessionChanged={reload}
      problemDraft={problemDraft}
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
    preview: session.workspace.preview ? <PreviewPanel preview={preview} /> : null,
  };
}

interface ExamIdeProps {
  sessionId: string;
  session: ExamSession;
  reload: () => void;
}

function ExamIde({ sessionId, session, reload }: ExamIdeProps) {
  const workspace = useWorkspace(sessionId);
  const terminal = useTerminal(sessionId, workspace.saveAll);
  const [bottomTab, setBottomTab] = useState<BottomTab>('results');
  const actions = useExamActions(sessionId, workspace, reload);
  const preview = usePreview(sessionId, workspace.saveAll);
  const [layout, setLayout] = useState<AssistantLayout>('integrated');
  const [viewStage, setViewStage] = useState<ExamStage | null>(null);
  const [problemDraft, setProblemDraft] = useState<ProblemDraft | null>(null);
  useAutosave(workspace);

  const assistant = assistantPanel({ session, workspace, reload, problemDraft });
  const prefillProblemQuestion = (text: string) => {
    setProblemDraft((previous) => ({ text, seq: (previous?.seq ?? 0) + 1 }));
  };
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
        error={actions.error ?? workspace.error}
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
            onAskExample={prefillProblemQuestion}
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
