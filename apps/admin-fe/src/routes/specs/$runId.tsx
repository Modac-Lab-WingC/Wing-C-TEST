import { createFileRoute, Link } from '@tanstack/react-router';

import { BuildRequestPanel } from '@/features/build/components/build-request-panel';
import { getRunPage } from '@/features/spec/api/runs';
import { RunDetail } from '@/features/spec/components/run-detail';
import { buildableTasks } from '@/features/spec/utils/buildable-tasks';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createFileRoute('/specs/$runId')({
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
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <Link to="/specs" className="text-sm text-muted-foreground hover:text-foreground">
        ← 명세 생성
      </Link>
      <RunDetail
        key={page.loadedAt}
        page={page}
        buildRequests={<BuildRequestPanel tasks={buildableTasks(page.spec)} />}
      />
    </main>
  );
}
