import { createFileRoute, Link } from '@tanstack/react-router';
import { ClipboardCheck, FileCheck2, Package, Timer } from 'lucide-react';

import { StatCard } from '@/features/dashboard/components/stat-card';
import { Page, PageHeader } from '@/shared/ui/page';
import { RefreshButton } from '@/shared/ui/refresh-button';

import { ApprovalPanel, ConfirmPanel, ReviewPanel } from './-dashboard-panels';
import { countLabel, countOf, isRunningBuild, loadDashboard, totalOf } from './-dashboard-summary';

export const Route = createFileRoute('/')({
  staticData: { breadcrumb: () => [{ label: '대시보드' }] },
  loader: loadDashboard,
  component: RouteComponent,
});

function RouteComponent() {
  const { builds, runs, approvalRows, reports } = Route.useLoaderData();
  return (
    <Page>
      <PageHeader
        title="대시보드"
        description="지금 손이 필요한 지원자·명세·빌드를 한 화면에 모았습니다."
        actions={<RefreshButton />}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Link
          to="/candidates"
          search={{ status: 'scored' }}
          className="block h-full rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="점수 확정 대기"
            value={countOf(reports, (report) => report.status === 'scored')}
            hint={`지원자 전체 ${totalOf(reports)}명`}
            icon={ClipboardCheck}
          />
        </Link>
        <Link
          to="/candidates"
          search={{ status: 'in_progress' }}
          className="block h-full rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="진행 중인 응시"
            value={countOf(reports, (report) => report.status === 'in_progress')}
            hint={`제출 ${countLabel(reports, (report) => report.status === 'submitted')}명 · 확정 ${countLabel(reports, (report) => report.status === 'confirmed')}명`}
            icon={Timer}
          />
        </Link>
        <Link
          to="/specs"
          search={{ status: 'awaiting_approval' }}
          className="block h-full rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="명세 승인 대기"
            value={countOf(runs, (run) => run.status === 'awaiting_approval')}
            hint={`진행 중 ${countLabel(runs, (run) => run.status === 'running')}건 · 전체 ${totalOf(runs)}건`}
            icon={FileCheck2}
          />
        </Link>
        <Link
          to="/builds"
          search={{ status: 'review' }}
          className="block h-full rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="빌드 검토 대기"
            value={countOf(builds, (build) => build.status === 'review')}
            hint={`생성 중 ${countLabel(builds, isRunningBuild)}건 · 실패 ${countLabel(builds, (build) => build.status === 'failed')}건`}
            icon={Package}
          />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ConfirmPanel reports={reports} />
        <ApprovalPanel runs={runs} approvalRows={approvalRows} />
        <ReviewPanel builds={builds} />
      </div>
    </Page>
  );
}
