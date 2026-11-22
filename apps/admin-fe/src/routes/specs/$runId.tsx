import { createFileRoute } from '@tanstack/react-router';

import { BuildRequestPanel } from '@/features/build/components/build-request-panel';
import { getRunPage } from '@/features/spec/api/runs';
import { RunDetail } from '@/features/spec/components/run-detail';
import { buildableTasks } from '@/features/spec/utils/buildable-tasks';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { RouteNotFound } from '@/shared/ui/route-not-found';
import { Page } from '@/shared/ui/page';

export const Route = createFileRoute('/specs/$runId')({
  staticData: {
    breadcrumb: () => [{ label: '명세', to: '/specs' }, { label: '명세 실행' }],
  },
  loader: ({ params }) => getRunPage(params.runId),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const page = Route.useLoaderData();
  if (!page) {
    return <RouteNotFound />;
  }
  return (
    <Page>
      <RunDetail
        key={page.loadedAt}
        page={page}
        buildRequests={<BuildRequestPanel tasks={buildableTasks(page.spec)} />}
      />
    </Page>
  );
}
