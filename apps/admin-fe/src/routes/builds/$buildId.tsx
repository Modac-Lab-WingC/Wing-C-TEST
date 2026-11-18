import { createFileRoute, Link } from '@tanstack/react-router';

import { getBuildPage } from '@/features/build/api/get-builds';
import { BuildDetail } from '@/features/build/components/build-detail';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createFileRoute('/builds/$buildId')({
  loader: ({ params }) => getBuildPage(params.buildId),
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
      <Link to="/builds" className="text-sm text-muted-foreground hover:text-foreground">
        ← 빌드 목록
      </Link>
      <BuildDetail key={page.loadedAt} page={page} />
    </main>
  );
}
