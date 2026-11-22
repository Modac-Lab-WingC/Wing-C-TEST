import { Badge } from '@wing/ui/components/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { Link } from '@tanstack/react-router';

import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import type { RecentRunRow, RunListItem } from '@/features/spec/types/spec';
import { withoutCompany } from '@/features/spec/utils/posting-name';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { CompanyLink } from '@/shared/ui/company-link';
import { formatKst } from '@/shared/utils/format-kst';

const STALE_RUNNING_MS = 1_800_000;

const FULL_COLUMN_COUNT = 6;

function isStale(run: RunListItem, checkedAt: number): boolean {
  if (run.status !== 'running' || !run.updated_at) {
    return false;
  }
  return checkedAt - Date.parse(run.updated_at) > STALE_RUNNING_MS;
}

interface RunTableProps {
  rows: RecentRunRow[];
  checkedAt: number;
  hideCompany?: boolean;
}

function RunTableRow({ row, checkedAt, hideCompany }: { row: RecentRunRow; checkedAt: number; hideCompany: boolean }) {
  const { run } = row;
  return (
    <TableRow className="relative has-[a:focus-visible]:bg-muted/60">
      <TableCell className="max-w-52 sm:max-w-96">
        <Link
          to="/specs/$runId"
          params={{ runId: run.run_id }}
          title={run.run_id}
          className="block truncate font-medium underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
        >
          {withoutCompany(row.postingLabel, run.company)}
        </Link>
        {run.status === 'running' && run.current_node && (
          <span className="text-xs text-muted-foreground">{run.current_node} 진행 중</span>
        )}
      </TableCell>
      {!hideCompany && (
        <TableCell className="relative z-10 hidden max-w-40 truncate sm:table-cell">
          {run.company_id ? (
            <CompanyLink companyId={run.company_id} name={run.company ?? run.company_id} />
          ) : (
            <span className="text-muted-foreground">회사 정보 없음</span>
          )}
        </TableCell>
      )}
      <TableCell className="hidden md:table-cell">
        <CareerLevelBadge info={run} />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1.5">
          <RunStatusBadge status={run.status} />
          {isStale(run, checkedAt) && <Badge variant="destructive">멈춤 의심</Badge>}
        </div>
      </TableCell>
      <TableCell className="hidden text-muted-foreground tabular-nums lg:table-cell">
        {run.revision ? `${String(run.revision)}판` : '–'}
      </TableCell>
      <TableCell className="hidden text-right text-muted-foreground tabular-nums md:table-cell">
        {formatKst(run.started_at)}
      </TableCell>
    </TableRow>
  );
}

export function RunTable({ rows, checkedAt, hideCompany = false }: RunTableProps) {
  const columnCount = hideCompany ? FULL_COLUMN_COUNT - 1 : FULL_COLUMN_COUNT;
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>공고</TableHead>
            {!hideCompany && <TableHead className="hidden sm:table-cell">회사</TableHead>}
            <TableHead className="hidden md:table-cell">신입·경력</TableHead>
            <TableHead>상태</TableHead>
            <TableHead className="hidden lg:table-cell">판</TableHead>
            <TableHead className="hidden text-right md:table-cell">시작</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columnCount} className="h-24 text-center text-muted-foreground">
                조건에 맞는 실행이 없습니다.
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <RunTableRow key={row.run.run_id} row={row} checkedAt={checkedAt} hideCompany={hideCompany} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
