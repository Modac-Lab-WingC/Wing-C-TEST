import { Button } from '@wing/ui/components/button';
import type { ReactNode } from 'react';

import { BuildQueueLine } from '@/features/build/components/build-queue-line';
import { BuildStageProgress } from '@/features/build/components/build-stage-progress';
import { BuildStatusBadge } from '@/features/build/components/build-status-badge';
import type { BuildDetail } from '@/features/build/types/build';
import { formatDateTime, stackOf } from '@/features/build/utils/build-format';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { CompanyLink } from '@/shared/ui/company-link';
import { PageHeader } from '@/shared/ui/page';
import { displayName } from '@/shared/utils/display-name';

interface BuildHeaderProps {
  build: BuildDetail;
  now: number;
  onOpenProblem: () => void;
  renderPosting: (postingId: string) => ReactNode;
}

export function BuildHeader({ build, now, onOpenProblem, renderPosting }: BuildHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={build.title ?? build.common_id}
        badges={
          <>
            <BuildStatusBadge status={build.status} />
            <CareerLevelBadge info={build} />
          </>
        }
        meta={
          <>
            {build.company_id ? (
              <CompanyLink companyId={build.company_id} name={build.company ?? build.company_id} />
            ) : (
              <span>회사 정보 없음</span>
            )}
            <span>{stackOf(build.template_ref)}</span>
            <span>만든 시각 {formatDateTime(build.created_at)}</span>
            {build.approved_by && (
              <span>
                승인 {displayName(build.approved_by)} · {formatDateTime(build.approved_at)}
              </span>
            )}
            <span className="font-mono" title={build.posting_id ?? undefined}>
              {build.build_id}
            </span>
            {build.posting_id && renderPosting(build.posting_id)}
          </>
        }
        actions={
          <Button variant="outline" size="sm" onClick={onOpenProblem}>
            문제 보기
          </Button>
        }
      />
      <BuildStageProgress build={build} now={now} />
      <BuildQueueLine build={build} />
    </div>
  );
}
