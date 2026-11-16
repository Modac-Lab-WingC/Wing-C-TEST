import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Columns3, LoaderCircle, Moon, PanelLeft, Play, Save, Send, Sun } from 'lucide-react';

import { Countdown } from '@/features/exam/components/countdown';
import { isFinished, isLocked, isStageOneGrading, stageName, submitLabel } from '@/features/exam/utils/stage-labels';
import type { ExamSession, ExamStage } from '@/features/exam/types/exam';
import { useIdeTheme } from '@/shared/hooks/use-ide-theme';

export type AssistantLayout = 'integrated' | 'tab';

interface ExamHeaderProps {
  session: ExamSession;
  stage: ExamStage;
  layout: AssistantLayout;
  busy: boolean;
  onLayoutChange: (layout: AssistantLayout) => void;
  onSave: () => void;
  onRunTests: () => void;
  onSubmit: () => void;
}

function ThemeToggle() {
  const { theme, toggle } = useIdeTheme();
  const label = theme === 'dark' ? '밝은 테마로 바꾸기' : '어두운 테마로 바꾸기';
  return (
    <Button size="icon-sm" variant="ghost" aria-label={label} title={label} onClick={toggle}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}

function StageStatus({ session }: { session: ExamSession }) {
  if (isFinished(session)) {
    return <Badge variant="outline">제출 완료</Badge>;
  }
  if (isStageOneGrading(session)) {
    return (
      <Badge variant="secondary">
        <LoaderCircle className="animate-spin" />
        1단계 채점 중
      </Badge>
    );
  }
  const stageTwo = session.stageTwo;
  return (
    <>
      <Badge variant="outline">{stageName(session.stage)}</Badge>
      {stageTwo === null ? (
        <Countdown startedAt={session.startedAt} limitMin={session.timeLimitMin} />
      ) : (
        <Countdown startedAt={stageTwo.startedAt} limitMin={stageTwo.timeLimitMin} />
      )}
    </>
  );
}

export function ExamHeader({
  session,
  stage,
  layout,
  busy,
  onLayoutChange,
  onSave,
  onRunTests,
  onSubmit,
}: ExamHeaderProps) {
  const finished = isLocked(session);
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b px-4 text-sm">
      <h1 className="min-w-0 truncate font-semibold">{session.title}</h1>
      <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
        <StageStatus session={session} />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <ThemeToggle />
        <Button
          size="sm"
          variant="ghost"
          title={layout === 'integrated' ? 'AI 탭 버전' : 'AI 통합 버전'}
          onClick={() => {
            onLayoutChange(layout === 'integrated' ? 'tab' : 'integrated');
          }}
        >
          {layout === 'integrated' ? <PanelLeft data-icon="inline-start" /> : <Columns3 data-icon="inline-start" />}
          <span className="max-xl:sr-only">{layout === 'integrated' ? 'AI 탭 버전' : 'AI 통합 버전'}</span>
        </Button>
        <Button size="sm" variant="outline" title="저장" disabled={busy || finished} onClick={onSave}>
          <Save data-icon="inline-start" />
          <span className="max-xl:sr-only">저장</span>
        </Button>
        <Button size="sm" variant="secondary" title="테스트 실행" disabled={busy || finished} onClick={onRunTests}>
          <Play data-icon="inline-start" />
          <span className="max-xl:sr-only">테스트 실행</span>
        </Button>
        <Button size="sm" disabled={busy || finished} onClick={onSubmit}>
          <Send data-icon="inline-start" />
          {submitLabel(session, stage)}
        </Button>
      </div>
    </header>
  );
}
