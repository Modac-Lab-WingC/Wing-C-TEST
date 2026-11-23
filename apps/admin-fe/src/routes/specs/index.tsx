import { Badge } from '@wing/ui/components/badge';
import { Tabs, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { createFileRoute } from '@tanstack/react-router';

import { getRecentRuns } from '@/features/spec/api/runs';
import { NewRunForm } from '@/features/spec/components/new-run-form';
import { RecentRuns } from '@/features/spec/components/recent-runs';
import { RUN_STATUSES } from '@/features/spec/constants/spec-labels';
import type { RunStatus } from '@/features/spec/types/spec';
import { useOpenedTabs } from '@/shared/hooks/use-opened-tabs';
import { KeptTabsContent } from '@/shared/ui/kept-tabs-content';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { Page, PageHeader } from '@/shared/ui/page';
import { RefreshButton } from '@/shared/ui/refresh-button';

type SpecsTab = 'runs' | 'new';

interface SpecsSearch {
  tab?: SpecsTab;
  status?: RunStatus;
}

function parseSpecsSearch(search: Record<string, unknown>): SpecsSearch {
  const status = RUN_STATUSES.find((value) => value === search.status);
  return {
    ...(search.tab === 'new' ? { tab: 'new' as const } : {}),
    ...(status ? { status } : {}),
  };
}

export const Route = createFileRoute('/specs/')({
  staticData: { breadcrumb: () => [{ label: '명세' }] },
  validateSearch: parseSpecsSearch,
  loader: () => getRecentRuns(),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const recent = Route.useLoaderData();
  const { tab = 'runs', status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const opened = useOpenedTabs(tab);
  const awaiting = recent.rows.filter((row) => row.run.status === 'awaiting_approval').length;
  return (
    <Page>
      <PageHeader
        title="명세"
        description="공고와 이력서로 과제 명세 초안을 만들고, 초안이 나오면 승인하거나 수정을 요청합니다."
        actions={<RefreshButton />}
      />
      <Tabs
        value={tab}
        onValueChange={(value) => {
          void navigate({ search: parseSpecsSearch({ tab: value, status }), replace: true });
        }}
        className="gap-4"
      >
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="runs">
            실행 목록
            {awaiting > 0 && <Badge className="ml-1">승인 대기 {awaiting}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="new">새 명세 만들기</TabsTrigger>
        </TabsList>
        {opened('runs') && (
          <KeptTabsContent value="runs">
            <RecentRuns
              data={recent}
              status={status ?? 'all'}
              onStatusChange={(next) => {
                void navigate({ search: next === 'all' ? {} : { status: next }, replace: true });
              }}
            />
          </KeptTabsContent>
        )}
        {opened('new') && (
          <KeptTabsContent value="new" className="max-w-4xl">
            <NewRunForm />
          </KeptTabsContent>
        )}
      </Tabs>
    </Page>
  );
}
