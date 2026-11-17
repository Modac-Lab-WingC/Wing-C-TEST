import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { cn } from '@wing/ui/lib/utils';
import { Lock } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { DiscoveredProblem } from '@/features/exam/components/discovered-problem';
import { MaterialPanel } from '@/features/exam/components/material-panel';
import { ProblemPanel } from '@/features/exam/components/problem-panel';
import { useProblemReveals } from '@/features/exam/hooks/use-problem-reveals';
import type { ExamSession, ExamStage, StageMaterials } from '@/features/exam/types/exam';
import { MarkdownView } from '@/shared/ui/markdown-view';
import { isFinished, isStageOneGrading, stageName } from '@/features/exam/utils/stage-labels';

type Stage = ExamStage;

interface QuestionPanelProps {
  session: ExamSession;
  stage: Stage;
  onStageChange: (stage: Stage) => void;
  onChanged: () => void;
  assistantTab: ReactNode;
}

type LeftTab = 'problem' | 'definition' | 'materials' | 'assistant';

interface StageView {
  problem: string | null;
  materials: StageMaterials;
  closed: boolean;
}

function stageTwoMarkdown(session: ExamSession): string {
  const stageTwo = session.stageTwo;
  if (stageTwo === null) {
    return '';
  }
  const deliverables = stageTwo.deliverables.map((item) => `- ${item}`).join('\n');
  return `# 2단계 상황\n\n${stageTwo.scenario}\n\n## 제출물\n\n${deliverables}`;
}

function viewOf(session: ExamSession, stage: Stage): StageView {
  if (stage === 'stage2' && session.stageTwo !== null) {
    return {
      problem: stageTwoMarkdown(session),
      materials: session.stageTwo.materials,
      closed: isFinished(session),
    };
  }
  return { problem: null, materials: session.materials, closed: isFinished(session) };
}

function stageNotice(session: ExamSession): string {
  if (isFinished(session)) {
    return session.stageTwoSkipped
      ? '제출을 마쳤습니다. 1단계 문제와 받은 자료만 다시 볼 수 있습니다.'
      : '최종 제출을 마쳤습니다. 1·2단계 문제와 받은 자료만 다시 볼 수 있습니다.';
  }
  if (isStageOneGrading(session)) {
    return '1단계 채점 중입니다. 채점이 끝나면 자동으로 다음 단계로 넘어갑니다.';
  }
  if (session.stageTwo === null) {
    return '이 과제는 2단계로 진행됩니다. 1단계를 제출하면 2단계(운영 상황 대응)가 열립니다.';
  }
  return '2단계 진행 중입니다. 1단계로 돌아가 자료를 더 보거나(남은 횟수 안에서) 1단계를 다시 제출할 수 있습니다.';
}

function StageSwitcher({
  session,
  stage,
  onChange,
}: {
  session: ExamSession;
  stage: Stage;
  onChange: (stage: Stage) => void;
}) {
  const items: ReadonlyArray<{ value: Stage; label: string; minutes: number; locked: boolean }> = [
    { value: 'stage1', label: stageName('stage1'), minutes: session.timeLimitMin, locked: false },
    {
      value: 'stage2',
      label: stageName('stage2'),
      minutes: session.stageTwoTimeLimitMin,
      locked: session.stageTwo === null,
    },
  ];
  return (
    <div className="space-y-1.5 border-b p-2">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            disabled={item.locked}
            title={item.locked ? '1단계를 제출하면 열립니다' : undefined}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-60',
              stage === item.value && 'bg-background text-foreground shadow-sm',
            )}
            onClick={() => {
              onChange(item.value);
            }}
          >
            {item.locked && <Lock className="size-3" />}
            {item.label} · {item.minutes}분
            {!isFinished(session) && session.stage === item.value && (
              <span className="size-1.5 rounded-full bg-primary" aria-label="진행 중" />
            )}
          </button>
        ))}
      </div>
      <p className="px-1 text-[11px] text-muted-foreground">{stageNotice(session)}</p>
    </div>
  );
}

function TabBody({ value, children }: { value: string; children: ReactNode }) {
  return (
    <TabsContent value={value} className="min-h-0 flex-1">
      <div className="h-full overflow-y-auto p-4 break-words">{children}</div>
    </TabsContent>
  );
}

function toLeftTab(value: string): LeftTab {
  if (value === 'definition' || value === 'materials' || value === 'assistant') {
    return value;
  }
  return 'problem';
}

export function QuestionPanel({ session, stage, onStageChange, onChanged, assistantTab }: QuestionPanelProps) {
  const [selectedTab, setTab] = useState<LeftTab>('problem');
  const tab = selectedTab === 'assistant' && assistantTab === null ? 'problem' : selectedTab;
  const view = viewOf(session, stage);
  const reveals = useProblemReveals(session.problem, tab === 'definition');
  const receivedHints = session.questions.filter((item) => item.hint).map((item) => item.answer);
  const hasDefinition = session.problem.discoverable.length > 0 || receivedHints.length > 0;
  return (
    <div className="flex h-full flex-col">
      <StageSwitcher session={session} stage={stage} onChange={onStageChange} />
      <Tabs
        value={tab}
        onValueChange={(next) => {
          setTab(toLeftTab(next));
        }}
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <TabsList variant="line" className="w-full justify-start border-b px-2">
          <TabsTrigger value="problem">문제</TabsTrigger>
          {hasDefinition && (
            <TabsTrigger value="definition">
              문제 정의
              {reveals.hasUnseen && (
                <span className="size-1.5 rounded-full bg-primary" aria-label="새로 알아낸 문제 정의가 있습니다" />
              )}
            </TabsTrigger>
          )}
          <TabsTrigger value="materials">자료</TabsTrigger>
          {assistantTab !== null && <TabsTrigger value="assistant">AI 도우미</TabsTrigger>}
        </TabsList>
        <TabBody value="problem">
          {view.problem === null ? <ProblemPanel problem={session.problem} /> : <MarkdownView source={view.problem} />}
        </TabBody>
        {hasDefinition && (
          <TabBody value="definition">
            <DiscoveredProblem
              sections={session.problem.discoverable}
              hints={receivedHints}
              freshIds={reveals.freshIds}
            />
          </TabBody>
        )}
        <TabBody value="materials">
          <MaterialPanel
            sessionId={session.id}
            stage={stage}
            materials={view.materials}
            closed={view.closed}
            onChanged={onChanged}
          />
        </TabBody>
        {assistantTab !== null && (
          <TabsContent value="assistant" forceMount className="min-h-0 flex-1 data-[state=inactive]:hidden">
            {assistantTab}
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
