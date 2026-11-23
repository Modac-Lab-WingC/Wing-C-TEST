import { Badge } from '@wing/ui/components/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { createFileRoute } from '@tanstack/react-router';

import { getBuilds } from '@/features/build/api/get-builds';
import { BuildListTable } from '@/features/build/components/build-list-table';
import type { BuildSummary } from '@/features/build/types/build';
import { CompanyIncidents } from '@/features/incident/components/company-incidents';
import { CompanyInterviews } from '@/features/interview/components/company-interviews';
import { getRecentRuns } from '@/features/spec/api/runs';
import { RunTable } from '@/features/spec/components/run-table';
import type { RecentRunRow } from '@/features/spec/types/spec';
import { useOpenedTabs } from '@/shared/hooks/use-opened-tabs';
import { KeptTabsContent } from '@/shared/ui/kept-tabs-content';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { Page, PageHeader } from '@/shared/ui/page';
import { RefreshButton } from '@/shared/ui/refresh-button';

const COMPANY_TABS = ['runs', 'builds', 'incidents', 'interviews'] as const;
type CompanyTab = (typeof COMPANY_TABS)[number];

function isCompanyTab(value: unknown): value is CompanyTab {
  return COMPANY_TABS.some((tab) => tab === value);
}

export const Route = createFileRoute('/companies/$companyId/')({
  staticData: {
    breadcrumb: (params) => [{ label: '회사', to: '/companies' }, { label: params.companyId ?? '' }],
  },
  validateSearch: (search: Record<string, unknown>): { tab?: CompanyTab } =>
    isCompanyTab(search.tab) && search.tab !== 'runs' ? { tab: search.tab } : {},
  loader: async ({ params }) => {
    const [runs, builds] = await Promise.all([getRecentRuns(params.companyId), getBuilds(params.companyId)]);
    return { runs, builds };
  },
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function CompanyTabList({ runs, builds }: { runs: RecentRunRow[]; builds: BuildSummary[] }) {
  const awaiting = runs.filter((row) => row.run.status === 'awaiting_approval').length;
  const review = builds.filter((build) => build.status === 'review').length;
  return (
    <TabsList className="max-w-full justify-start overflow-x-auto">
      <TabsTrigger value="runs">
        명세 실행 {runs.length}
        {awaiting > 0 && <Badge className="ml-1">승인 대기 {awaiting}</Badge>}
      </TabsTrigger>
      <TabsTrigger value="builds">
        빌드 {builds.length}
        {review > 0 && <Badge className="ml-1">검토 대기 {review}</Badge>}
      </TabsTrigger>
      <TabsTrigger value="incidents">회사 사례</TabsTrigger>
      <TabsTrigger value="interviews">채용담당자 인터뷰</TabsTrigger>
    </TabsList>
  );
}

function RouteComponent() {
  const { runs, builds } = Route.useLoaderData();
  const { companyId } = Route.useParams();
  const { tab = 'runs' } = Route.useSearch();
  const navigate = Route.useNavigate();
  const opened = useOpenedTabs(tab);
  const first = runs.rows[0]?.run ?? builds[0];
  return (
    <Page>
      <PageHeader
        title={first?.company ?? companyId}
        badges={first?.company_known === false ? <Badge variant="outline">온톨로지에 없는 회사</Badge> : undefined}
        actions={<RefreshButton />}
      />
      <Tabs
        value={tab}
        onValueChange={(value) => {
          void navigate({ search: isCompanyTab(value) && value !== 'runs' ? { tab: value } : {}, replace: true });
        }}
        className="gap-4"
      >
        <CompanyTabList runs={runs.rows} builds={builds} />
        <TabsContent value="runs">
          <RunTable rows={runs.rows} hideCompany />
        </TabsContent>
        <TabsContent value="builds">
          <BuildListTable rows={builds} hideCompany />
        </TabsContent>
        {opened('incidents') && (
          <KeptTabsContent value="incidents">
            <CompanyIncidents companyId={companyId} />
          </KeptTabsContent>
        )}
        {opened('interviews') && (
          <KeptTabsContent value="interviews">
            <CompanyInterviews companyId={companyId} />
          </KeptTabsContent>
        )}
      </Tabs>
    </Page>
  );
}
