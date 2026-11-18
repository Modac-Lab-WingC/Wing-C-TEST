import { createFileRoute } from '@tanstack/react-router';

import { getBuilds } from '@/features/build/api/get-builds';
import { CompanyList } from '@/features/company/components/company-list';
import { summarizeCompanies } from '@/features/company/utils/company-summary';
import { getRunItems } from '@/features/spec/api/runs';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { TaskApiLogoutButton } from '@/features/task-api-auth/components/task-api-logout-button';

export const Route = createFileRoute('/companies/')({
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
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="text-2xl font-semibold">회사</h1>
          <p className="text-sm text-muted-foreground">
            회사를 고르면 그 회사의 명세 실행과 빌드를 함께 봅니다. 최근에 실행·빌드가 있었던 회사가 앞에 옵니다.
          </p>
        </div>
        <TaskApiLogoutButton />
      </div>
      <CompanyList overview={overview} />
    </main>
  );
}
