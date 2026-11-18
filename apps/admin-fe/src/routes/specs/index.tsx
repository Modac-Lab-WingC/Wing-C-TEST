import { createFileRoute } from '@tanstack/react-router';

import { getRecentRunRows } from '@/features/spec/api/runs';
import { NewRunForm } from '@/features/spec/components/new-run-form';
import { RecentRuns } from '@/features/spec/components/recent-runs';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { TaskApiLogoutButton } from '@/features/task-api-auth/components/task-api-logout-button';

export const Route = createFileRoute('/specs/')({
  loader: () => getRecentRunRows(),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const rows = Route.useLoaderData();
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="text-2xl font-semibold">명세 생성</h1>
          <p className="text-sm text-muted-foreground">
            공고를 고르고 이력서를 넣으면 Task API 가 과제 명세 초안을 만듭니다. 초안이 나오면 승인하거나 수정을
            요청합니다.
          </p>
        </div>
        <TaskApiLogoutButton />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <NewRunForm />
        <RecentRuns rows={rows} />
      </div>
    </main>
  );
}
