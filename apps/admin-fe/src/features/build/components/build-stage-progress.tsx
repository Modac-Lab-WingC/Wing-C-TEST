import { cn } from '@wing/ui/lib/utils';
import { Fragment } from 'react';

import type { BuildSummary } from '@/features/build/types/build';
import { type StageState, stageProgress } from '@/features/build/utils/stage-progress';

const STATE_MARK: Record<StageState, string> = { todo: '', done: '✓', now: '●', fail: '✗' };

const STATE_CLASS: Record<StageState, string> = {
  todo: 'text-muted-foreground',
  done: 'text-foreground',
  now: 'font-semibold text-foreground',
  fail: 'text-destructive',
};

function StageChip({
  state,
  label,
  detail,
  title,
}: {
  state: StageState;
  label: string;
  detail?: string | null;
  title?: string | null;
}) {
  return (
    <span
      title={title ?? undefined}
      className={cn('inline-flex items-baseline gap-1 rounded-md border px-2 py-0.5', STATE_CLASS[state])}
    >
      {STATE_MARK[state] !== '' && <span>{STATE_MARK[state]}</span>}
      {label}
      {detail && <small className="text-xs text-muted-foreground">{detail}</small>}
    </span>
  );
}

export function BuildStageProgress({ build, now }: { build: BuildSummary; now: number }) {
  const progress = stageProgress(build, now);
  if (progress.kind === 'none') {
    return null;
  }
  if (progress.kind === 'waiting') {
    return <p className="text-xs text-muted-foreground">대기열 — builder 가 가져가기를 기다리는 중</p>;
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      {progress.cells.map((cell) => (
        <Fragment key={cell.key}>
          <StageChip state={cell.state} label={cell.label} detail={cell.detail} title={cell.at} />
          <span className="text-muted-foreground">→</span>
        </Fragment>
      ))}
      {progress.review !== null && <StageChip state={progress.review} label="검토" />}
      <span className="ml-1 text-muted-foreground">
        {progress.running ? '진행' : '합계'} {progress.total}
        {progress.attempt > 1 && ` · 시도 ${String(progress.attempt)}회`}
      </span>
    </div>
  );
}
