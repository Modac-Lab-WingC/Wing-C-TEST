import { Badge } from '@wing/ui/components/badge';
import { Link } from '@tanstack/react-router';

import type { RecentRunRow } from '@/features/spec/api/runs';
import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import { Placeholder } from '@/shared/ui/page-section';

const RUN_ID_PREVIEW_LENGTH = 8;
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short' });

export function RecentRuns({ rows }: { rows: RecentRunRow[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-baseline gap-2">
        <h2 className="text-base font-semibold">최근 실행</h2>
        <span className="text-xs text-muted-foreground">이 브라우저에서 시작한 실행만 보입니다 (최근 10건)</span>
      </div>
      {rows.length === 0 ? (
        <Placeholder>아직 없습니다.</Placeholder>
      ) : (
        <ul className="flex flex-col gap-1">
          {rows.map((row) => (
            <li key={row.runId}>
              <Link
                to="/specs/$runId"
                params={{ runId: row.runId }}
                className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm hover:bg-muted/50"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{row.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {DATE_TIME_FORMAT.format(new Date(row.at))} · 실행{' '}
                    <span className="font-mono">{row.runId.slice(0, RUN_ID_PREVIEW_LENGTH)}</span>
                  </span>
                </span>
                {row.status === null ? <Badge variant="outline">없음</Badge> : <RunStatusBadge status={row.status} />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
