import { Badge } from '@wing/ui/components/badge';
import { Link } from '@tanstack/react-router';

import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import type { RecentRunRow, RecentRuns as RecentRunsData, RunListItem } from '@/features/spec/types/spec';
import { Placeholder } from '@/shared/ui/page-section';

const RUN_ID_PREVIEW_LENGTH = 8;
const STALE_RUNNING_MS = 1_800_000;
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short' });

function isStale(run: RunListItem, checkedAt: number): boolean {
  if (run.status !== 'running' || !run.updated_at) {
    return false;
  }
  return checkedAt - Date.parse(run.updated_at) > STALE_RUNNING_MS;
}

function runMeta(run: RunListItem): string {
  return [
    run.started_at ? DATE_TIME_FORMAT.format(new Date(run.started_at)) : null,
    `실행 ${run.run_id.slice(0, RUN_ID_PREVIEW_LENGTH)}`,
    run.revision ? `${String(run.revision)}판` : null,
    run.status === 'running' ? run.current_node : null,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' · ');
}

function RecentRunItem({ row, checkedAt }: { row: RecentRunRow; checkedAt: number }) {
  const { run } = row;
  return (
    <li>
      <Link
        to="/specs/$runId"
        params={{ runId: run.run_id }}
        className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm hover:bg-muted/50"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{row.postingLabel}</span>
          <span className="truncate text-xs text-muted-foreground">{runMeta(run)}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <RunStatusBadge status={run.status} />
          {isStale(run, checkedAt) && <Badge variant="destructive">멈춤 의심</Badge>}
        </span>
      </Link>
    </li>
  );
}

export function RecentRuns({ data }: { data: RecentRunsData }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold">최근 실행</h2>
        <span className="text-xs text-muted-foreground">
          최근에 시작한 {data.rows.length}건 · 30분 넘게 진행이 없는 실행은 멈춤 의심으로 표시합니다
        </span>
      </div>
      {data.rows.length === 0 ? (
        <Placeholder>아직 없습니다.</Placeholder>
      ) : (
        <ul className="flex max-h-[70svh] flex-col gap-1 overflow-y-auto">
          {data.rows.map((row) => (
            <RecentRunItem key={row.run.run_id} row={row} checkedAt={data.checkedAt} />
          ))}
        </ul>
      )}
    </section>
  );
}
