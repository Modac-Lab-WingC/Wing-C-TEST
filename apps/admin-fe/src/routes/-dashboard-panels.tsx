import { Button } from '@wing/ui/components/button';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@wing/ui/components/item';
import { Link } from '@tanstack/react-router';

import { stackOf } from '@/features/build/utils/build-format';
import { DashboardPanel } from '@/features/dashboard/components/dashboard-panel';
import { withoutCompany } from '@/features/spec/utils/posting-name';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { formatKst } from '@/shared/utils/format-kst';

import { approvalQueue, confirmQueue, type DashboardData, reviewQueue } from './-dashboard-summary';

function errorOf(loaded: { ok: true } | { ok: false; message: string }): string | null {
  return loaded.ok ? null : loaded.message;
}

export function ConfirmPanel({ reports }: Pick<DashboardData, 'reports'>) {
  const queue = reports.ok ? confirmQueue(reports.items) : [];
  return (
    <DashboardPanel
      title="점수 확정 대기"
      description="AI 채점이 끝나 확정을 기다리는 지원자"
      viewAll={
        <Button asChild variant="outline" size="sm">
          <Link to="/candidates" search={{ status: 'scored' }}>
            모두 보기
          </Link>
        </Button>
      }
      error={errorOf(reports)}
      isEmpty={queue.length === 0}
      emptyText="확정할 지원자가 없습니다."
    >
      {queue.map((report) => (
        <Item key={report.sessionId} asChild size="sm">
          <Link to="/candidates/$sessionId" params={{ sessionId: report.sessionId }}>
            <ItemContent className="min-w-0">
              <ItemTitle className="w-full truncate">{`${report.displayId} · ${report.candidateId}`}</ItemTitle>
              <ItemDescription className="truncate">{`${report.jobTitle} · ${report.taskTitle}`}</ItemDescription>
            </ItemContent>
            <ItemActions>
              {report.processTotal !== null && (
                <span className="text-sm text-muted-foreground tabular-nums">{report.processTotal}점</span>
              )}
            </ItemActions>
          </Link>
        </Item>
      ))}
    </DashboardPanel>
  );
}

export function ApprovalPanel({ runs, approvalRows }: Pick<DashboardData, 'runs' | 'approvalRows'>) {
  const queue = runs.ok ? approvalQueue(runs.items) : [];
  const labelOf = new Map(approvalRows.map((row) => [row.run.run_id, row.postingLabel]));
  return (
    <DashboardPanel
      title="명세 승인 대기"
      description="생성이 끝나 승인을 기다리는 명세 실행"
      viewAll={
        <Button asChild variant="outline" size="sm">
          <Link to="/specs" search={{ status: 'awaiting_approval' }}>
            모두 보기
          </Link>
        </Button>
      }
      error={errorOf(runs)}
      isEmpty={queue.length === 0}
      emptyText="승인할 명세가 없습니다."
    >
      {queue.map((run) => (
        <Item key={run.run_id} asChild size="sm">
          <Link to="/specs/$runId" params={{ runId: run.run_id }}>
            <ItemContent className="min-w-0">
              <ItemTitle className="w-full truncate">
                {withoutCompany(labelOf.get(run.run_id) ?? run.company ?? '회사 정보 없음', run.company)}
              </ItemTitle>
              <ItemDescription className="truncate">
                {[run.company, `${formatKst(run.started_at)} 시작`].filter(Boolean).join(' · ')}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <CareerLevelBadge info={run} />
            </ItemActions>
          </Link>
        </Item>
      ))}
    </DashboardPanel>
  );
}

export function ReviewPanel({ builds }: Pick<DashboardData, 'builds'>) {
  const queue = builds.ok ? reviewQueue(builds.items) : [];
  return (
    <DashboardPanel
      title="빌드 검토 대기"
      description="시작 코드·테스트·이미지를 보고 쓸지 정할 빌드"
      viewAll={
        <Button asChild variant="outline" size="sm">
          <Link to="/builds" search={{ status: 'review' }}>
            모두 보기
          </Link>
        </Button>
      }
      error={errorOf(builds)}
      isEmpty={queue.length === 0}
      emptyText="검토할 빌드가 없습니다."
    >
      {queue.map((build) => (
        <Item key={build.build_id} asChild size="sm">
          <Link to="/builds/$buildId" params={{ buildId: build.build_id }}>
            <ItemContent className="min-w-0">
              <ItemTitle className="w-full truncate">{build.title ?? build.common_id}</ItemTitle>
              <ItemDescription className="truncate">{`${build.company ?? '회사 정보 없음'} · ${stackOf(build.template_ref)}`}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <CareerLevelBadge info={build} />
            </ItemActions>
          </Link>
        </Item>
      ))}
    </DashboardPanel>
  );
}
