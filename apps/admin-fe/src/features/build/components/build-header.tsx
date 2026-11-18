import { Button } from '@wing/ui/components/button';

import { BuildQueueLine } from '@/features/build/components/build-queue-line';
import { BuildStageProgress } from '@/features/build/components/build-stage-progress';
import { BuildStatusBadge } from '@/features/build/components/build-status-badge';
import type { BuildDetail } from '@/features/build/types/build';
import { formatDateTime } from '@/features/build/utils/build-format';
import { displayName } from '@/shared/utils/display-name';

interface BuildHeaderProps {
  build: BuildDetail;
  now: number;
  onOpenProblem: () => void;
}

export function BuildHeader({ build, now, onOpenProblem }: BuildHeaderProps) {
  return (
    <header className="flex flex-wrap items-start gap-4 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
          {build.company && <span className="font-medium text-foreground">{build.company}</span>}
          {build.posting_id && <span className="font-mono">{build.posting_id}</span>}
        </div>
        <h1 className="text-xl font-semibold">{build.title ?? build.common_id}</h1>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="font-mono">{build.build_id}</span>
          <span>{build.template_ref ?? '–'}</span>
          <span>만든 시각 {formatDateTime(build.created_at)}</span>
          {build.approved_by && (
            <span>
              승인 {displayName(build.approved_by)} · {formatDateTime(build.approved_at)}
            </span>
          )}
        </div>
        <BuildStageProgress build={build} now={now} />
        <BuildQueueLine build={build} />
      </div>
      <div className="flex items-center gap-2">
        <BuildStatusBadge status={build.status} />
        <Button variant="outline" size="sm" onClick={onOpenProblem}>
          문제 보기
        </Button>
      </div>
    </header>
  );
}
