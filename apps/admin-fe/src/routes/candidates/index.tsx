import { createFileRoute } from '@tanstack/react-router';

import { getReportSummaries } from '@/features/report/api/get-reports';
import { CandidateList } from '@/features/report/components/candidate-list';
import { ReportLoadError } from '@/features/report/components/report-load-error';
import { REPORT_STATUSES } from '@/features/report/constants/report-labels';
import type { ReportStatus } from '@/features/report/types/report';
import { Page, PageHeader } from '@/shared/ui/page';
import { RefreshButton } from '@/shared/ui/refresh-button';

export const Route = createFileRoute('/candidates/')({
  staticData: { breadcrumb: () => [{ label: '지원자' }] },
  validateSearch: (search: Record<string, unknown>): { status?: ReportStatus } => {
    const status = REPORT_STATUSES.find((value) => value === search.status);
    return status ? { status } : {};
  },
  loader: () => getReportSummaries(),
  component: RouteComponent,
  errorComponent: ReportLoadError,
});

function RouteComponent() {
  const summaries = Route.useLoaderData();
  const { status = 'all' } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Page>
      <PageHeader
        title="지원자"
        description="결과 평가와 과정 평가는 합치지 않고 따로 봅니다. 줄을 누르면 평가 리포트가 열립니다."
        actions={<RefreshButton />}
      />
      <CandidateList
        summaries={summaries}
        status={status}
        onStatusChange={(next) => {
          void navigate({ search: next === 'all' ? {} : { status: next }, replace: true });
        }}
      />
    </Page>
  );
}
