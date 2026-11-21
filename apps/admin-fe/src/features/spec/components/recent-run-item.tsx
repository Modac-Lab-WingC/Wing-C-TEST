import { Link } from '@tanstack/react-router';

import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import type { RecentRunRow, RunListItem, RunStatus } from '@/features/spec/types/spec';
import { withoutCompany } from '@/features/spec/utils/posting-name';
import { nodeLabel } from '@/features/spec/utils/run-pipeline';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';

const RUN_ID_PREVIEW_LENGTH = 8;
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short' });

const STATUSES_WITH_NODE: readonly RunStatus[] = ['running', 'interrupted', 'failed'];

function runMeta(run: RunListItem): string {
  return [
    run.started_at ? DATE_TIME_FORMAT.format(new Date(run.started_at)) : null,
    `실행 ${run.run_id.slice(0, RUN_ID_PREVIEW_LENGTH)}`,
    run.revision ? `${String(run.revision)}판` : null,
    STATUSES_WITH_NODE.includes(run.status) && run.current_node ? nodeLabel(run.current_node) : null,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' · ');
}

interface RecentRunItemProps {
  row: RecentRunRow;
  hideCompany?: boolean;
}

export function RecentRunItem({ row, hideCompany = false }: RecentRunItemProps) {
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
        <span className="flex shrink-0 items-center gap-1">
          <CareerLevelBadge info={run} />
          <RunStatusBadge status={run.status} />
        </span>
      </Link>
    </li>
  );
}
