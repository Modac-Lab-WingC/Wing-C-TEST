import { Link } from '@tanstack/react-router';

import { BuildStatusBadge } from '@/features/build/components/build-status-badge';
import type { BuildSummary } from '@/features/build/types/build';
import { formatDateTime, isRunningStatus, stackOf } from '@/features/build/utils/build-format';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';

const COLUMN_COUNT = 3;

function BuildRow({ build }: { build: BuildSummary }) {
  const showStage = Boolean(build.stage) && build.status !== 'pending' && isRunningStatus(build.status);
  return (
    <tr className="relative cursor-pointer border-b last:border-b-0 focus-within:bg-muted/50 hover:bg-muted/50">
      <td className="px-4 py-3">
        <Link
          to="/builds/$buildId"
          params={{ buildId: build.build_id }}
          className="font-medium underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
        >
          {build.title ?? build.common_id}
        </Link>
        <div className="font-mono text-xs text-muted-foreground">
          {[build.build_id, stackOf(build.template_ref), build.posting_id].filter(Boolean).join(' · ')}
        </div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <BuildStatusBadge status={build.status} />
          <CareerLevelBadge info={build} />
          {showStage && <span className="text-xs text-muted-foreground">{build.stage}</span>}
        </div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(build.created_at)}</td>
    </tr>
  );
}

export function BuildListTable({ rows }: { rows: BuildSummary[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-2 font-medium">빌드</th>
            <th className="px-4 py-2 font-medium">상태</th>
            <th className="px-4 py-2 font-medium">만든 시각</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={COLUMN_COUNT} className="px-4 py-8 text-center text-muted-foreground">
                조건에 맞는 빌드가 없습니다.
              </td>
            </tr>
          )}
          {rows.map((build) => (
            <BuildRow key={build.build_id} build={build} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
