import { createFileRoute } from '@tanstack/react-router';

import { getBuilds } from '@/features/build/api/get-builds';
import { CompanyList } from '@/features/company/components/company-list';
import { summarizeCompanies } from '@/features/company/utils/company-summary';
import { getRunItems } from '@/features/spec/api/runs';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { Page, PageHeader } from '@/shared/ui/page';
import { RefreshButton } from '@/shared/ui/refresh-button';

export const Route = createFileRoute('/companies/')({
  staticData: { breadcrumb: () => [{ label: '회사' }] },
  loader: async () => {
    const [runs, builds] = await Promise.all([getRunItems(), getBuilds()]);
    return summarizeCompanies([
      ...runs.map((run) => ({ ...run, kind: 'run' as const, at: run.started_at })),
      ...builds.map((build) => ({ ...build, kind: 'build' as const, at: build.created_at })),
    ]);
  },
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const overview = Route.useLoaderData();
  return (
    <Page>
      <PageHeader
        title="회사"
        description="회사를 고르면 그 회사의 명세 실행·빌드·사례·인터뷰를 함께 봅니다. 최근 활동 순입니다."
        actions={<RefreshButton />}
      />
      <CompanyList overview={overview} />
    </Page>
  );
}
