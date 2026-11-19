import { Badge } from '@wing/ui/components/badge';
import { createFileRoute, Link } from '@tanstack/react-router';

import { getBuilds } from '@/features/build/api/get-builds';
import { BuildListTable } from '@/features/build/components/build-list-table';
import { CompanyIncidents } from '@/features/incident/components/company-incidents';
import { CompanyInterviews } from '@/features/interview/components/company-interviews';
import { getRecentRuns } from '@/features/spec/api/runs';
import { RunRows } from '@/features/spec/components/run-rows';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { PageSection } from '@/shared/ui/page-section';

export const Route = createFileRoute('/companies/$companyId/')({
  loader: async ({ params }) => {
    const [runs, builds] = await Promise.all([getRecentRuns(params.companyId), getBuilds(params.companyId)]);
    return { runs, builds };
  },
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const { runs, builds } = Route.useLoaderData();
  const { companyId } = Route.useParams();
  const first = runs.rows[0]?.run ?? builds[0];
  const awaiting = runs.rows.filter((row) => row.run.status === 'awaiting_approval').length;
  const review = builds.filter((build) => build.status === 'review').length;
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <Link to="/companies" className="text-sm text-muted-foreground hover:text-foreground">
        ← 회사 목록
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold">{first?.company ?? companyId}</h1>
        {first?.company_known === false && <Badge variant="outline">온톨로지에 없는 회사</Badge>}
      </div>
      <CompanyIncidents companyId={companyId} />
      <CompanyInterviews companyId={companyId} />
      <PageSection
        id="company-runs"
        title={`명세 실행 ${String(runs.rows.length)}건`}
        aside={awaiting > 0 ? `승인 대기 ${String(awaiting)}건` : undefined}
      >
        <RunRows data={runs} hideCompany />
      </PageSection>
      <PageSection
        id="company-builds"
        title={`빌드 ${String(builds.length)}건`}
        aside={review > 0 ? `검토 ${String(review)}건` : undefined}
      >
        <BuildListTable rows={builds} />
      </PageSection>
    </main>
  );
}
