import { Badge } from '@wing/ui/components/badge';
import { Link } from '@tanstack/react-router';

import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import type { RecentRunRow, RunListItem } from '@/features/spec/types/spec';
import { withoutCompany } from '@/features/spec/utils/posting-name';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';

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

interface RecentRunItemProps {
  row: RecentRunRow;
  checkedAt: number;
  hideCompany?: boolean;
}

export function RecentRunItem({ row, checkedAt, hideCompany = false }: RecentRunItemProps) {
  const { run } = row;
  const label = hideCompany ? withoutCompany(row.postingLabel, run.company) : row.postingLabel;
  return (
    <li>
      <Link
        to="/specs/$runId"
        params={{ runId: run.run_id }}
        className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm hover:bg-muted/50"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{label}</span>
          <span className="truncate text-xs text-muted-foreground">{runMeta(run)}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="flex items-center gap-1">
            <CareerLevelBadge info={run} />
            <RunStatusBadge status={run.status} />
          </span>
          {isStale(run, checkedAt) && <Badge variant="destructive">멈춤 의심</Badge>}
        </span>
      </Link>
    </li>
  );
}
