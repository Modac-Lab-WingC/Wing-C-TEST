import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Columns3, PanelLeft, Play, Save, Send } from 'lucide-react';

import { Countdown } from '@/features/exam/components/countdown';
import { isFinished, stageName, submitLabel } from '@/features/exam/utils/stage-labels';
import type { ExamSession, ExamStage } from '@/features/exam/types/exam';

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

function StageStatus({ session }: { session: ExamSession }) {
  if (isFinished(session)) {
    return <Badge variant="outline">제출 완료</Badge>;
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
  const finished = isFinished(session);
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b px-4 text-sm">
      <h1 className="truncate font-semibold">{session.title}</h1>
      <StageStatus session={session} />
      <div className="ml-auto flex items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            onLayoutChange(layout === 'integrated' ? 'tab' : 'integrated');
          }}
        >
          {layout === 'integrated' ? <PanelLeft data-icon="inline-start" /> : <Columns3 data-icon="inline-start" />}
          {layout === 'integrated' ? 'AI 탭 버전' : 'AI 통합 버전'}
        </Button>
        <Button size="sm" variant="outline" disabled={busy || finished} onClick={onSave}>
          <Save data-icon="inline-start" />
          저장
        </Button>
        <Button size="sm" variant="secondary" disabled={busy || finished} onClick={onRunTests}>
          <Play data-icon="inline-start" />
          테스트 실행
        </Button>
        <Button size="sm" disabled={busy || finished} onClick={onSubmit}>
          <Send data-icon="inline-start" />
          {submitLabel(session, stage)}
        </Button>
      </div>
    </header>
  );
}
