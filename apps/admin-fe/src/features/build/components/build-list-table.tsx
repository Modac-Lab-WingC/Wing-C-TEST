import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { Link } from '@tanstack/react-router';

import { BuildStatusBadge } from '@/features/build/components/build-status-badge';
import type { BuildSummary } from '@/features/build/types/build';
import { formatDateTime, isRunningStatus, stackOf } from '@/features/build/utils/build-format';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { CompanyLink } from '@/shared/ui/company-link';

const FULL_COLUMN_COUNT = 6;

function BuildRow({ build, hideCompany }: { build: BuildSummary; hideCompany: boolean }) {
  const showStage = Boolean(build.stage) && build.status !== 'pending' && isRunningStatus(build.status);
  return (
    <TableRow className="relative has-[a:focus-visible]:bg-muted/60">
      <TableCell className="max-w-52 sm:max-w-96">
        <Link
          to="/builds/$buildId"
          params={{ buildId: build.build_id }}
          title={[build.build_id, build.posting_id].filter(Boolean).join('\n')}
          className="block truncate font-medium underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
        >
          {build.title ?? build.common_id}
        </Link>
      </TableCell>
      {!hideCompany && (
        <TableCell className="relative z-10 hidden max-w-40 truncate sm:table-cell">
          {build.company_id ? (
            <CompanyLink companyId={build.company_id} name={build.company ?? build.company_id} />
          ) : (
            <span className="text-muted-foreground">회사 정보 없음</span>
          )}
        </TableCell>
      )}
      <TableCell className="hidden text-muted-foreground lg:table-cell">{stackOf(build.template_ref)}</TableCell>
      <TableCell className="hidden md:table-cell">
        <CareerLevelBadge info={build} />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <BuildStatusBadge status={build.status} />
          {showStage && <span className="text-xs text-muted-foreground">{build.stage}</span>}
        </div>
      </TableCell>
      <TableCell className="hidden text-right text-muted-foreground tabular-nums md:table-cell">
        {formatDateTime(build.created_at)}
      </TableCell>
    </TableRow>
  );
}

export function BuildListTable({ rows, hideCompany = false }: { rows: BuildSummary[]; hideCompany?: boolean }) {
  const columnCount = hideCompany ? FULL_COLUMN_COUNT - 1 : FULL_COLUMN_COUNT;
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>빌드</TableHead>
            {!hideCompany && <TableHead className="hidden sm:table-cell">회사</TableHead>}
            <TableHead className="hidden lg:table-cell">스택</TableHead>
            <TableHead className="hidden md:table-cell">신입·경력</TableHead>
            <TableHead>상태</TableHead>
            <TableHead className="hidden text-right md:table-cell">만든 시각</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columnCount} className="h-24 text-center text-muted-foreground">
                조건에 맞는 빌드가 없습니다.
              </TableCell>
            </TableRow>
          )}
          {rows.map((build) => (
            <BuildRow key={build.build_id} build={build} hideCompany={hideCompany} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
