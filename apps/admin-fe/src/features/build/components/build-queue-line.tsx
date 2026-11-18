import { SUPERSEDED_ERROR, SUPERSEDED_MESSAGE } from '@/features/build/constants/build-labels';
import type { BuildSummary } from '@/features/build/types/build';
import { formatCost, formatDateTime } from '@/features/build/utils/build-format';
import { displayName } from '@/shared/utils/display-name';

const QUEUE_COST_DIGITS = 2;

function progressParts(build: BuildSummary): string[] {
  if (build.stage_log.length > 0) {
    return [];
  }
  const parts: string[] = [];
  if (build.stage) {
    parts.push(`단계 ${build.stage}`);
  }
  if (build.attempt > 1) {
    parts.push(`시도 ${String(build.attempt)}회`);
  }
  if (build.cost_usd > 0) {
    parts.push(`비용 ${formatCost(build.cost_usd, QUEUE_COST_DIGITS)}`);
  }
  return parts;
}

function packageParts(build: BuildSummary): string[] {
  if (build.status !== 'approved' && build.status !== 'published') {
    return [];
  }
  return [
    build.packages_final_at ? `묶음 확정 ${formatDateTime(build.packages_final_at)}` : '묶음 확정 대기 (builder)',
  ];
}

function queueParts(build: BuildSummary): string[] {
  return [
    `요청 ${displayName(build.requested_by ?? '')} · ${formatDateTime(build.requested_at)}`,
    ...progressParts(build),
    ...(build.finished_at ? [`끝 ${formatDateTime(build.finished_at)}`] : []),
    ...packageParts(build),
  ];
}

export function BuildQueueLine({ build }: { build: BuildSummary }) {
  if (!build.requested_by) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {queueParts(build).map((part) => (
          <span key={part}>{part}</span>
        ))}
      </div>
      {build.error && (
        <p className="text-destructive">{build.error === SUPERSEDED_ERROR ? SUPERSEDED_MESSAGE : build.error}</p>
      )}
    </div>
  );
}
