import { Button } from '@wing/ui/components/button';
import { createFileRoute, useRouter } from '@tanstack/react-router';

import { getBuilds } from '@/features/build/api/get-builds';
import { BuildList } from '@/features/build/components/build-list';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { TaskApiLogoutButton } from '@/features/task-api-auth/components/task-api-logout-button';

export const Route = createFileRoute('/builds/')({
  loader: () => getBuilds(),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const builds = Route.useLoaderData();
  const router = useRouter();
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="text-2xl font-semibold">빌드</h1>
          <p className="text-sm text-muted-foreground">
            Task API 의 공통 과제 빌드입니다. 검토 중인 빌드는 시작 코드·테스트·이미지를 보고 쓸지 정합니다.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void router.invalidate();
          }}
        >
          새로 고침
        </Button>
        <TaskApiLogoutButton />
      </div>
      <BuildList builds={builds} />
    </main>
  );
}
