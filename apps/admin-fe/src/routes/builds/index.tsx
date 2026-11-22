import { createFileRoute } from '@tanstack/react-router';

import { getBuilds } from '@/features/build/api/get-builds';
import { BuildList } from '@/features/build/components/build-list';
import type { BuildStatus } from '@/features/build/types/build';
import { isBuildStatus } from '@/features/build/utils/build-format';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { Page, PageHeader } from '@/shared/ui/page';
import { RefreshButton } from '@/shared/ui/refresh-button';

export const Route = createFileRoute('/builds/')({
  staticData: { breadcrumb: () => [{ label: '빌드' }] },
  validateSearch: (search: Record<string, unknown>): { status?: BuildStatus } =>
    typeof search.status === 'string' && isBuildStatus(search.status) ? { status: search.status } : {},
  loader: () => getBuilds(),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const builds = Route.useLoaderData();
  const { status = 'all' } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Page>
      <PageHeader
        title="빌드"
        description="Task API 의 공통 과제 빌드입니다. 검토 대기 빌드는 시작 코드·테스트·이미지를 보고 쓸지 정합니다."
        actions={<RefreshButton />}
      />
      <BuildList
        builds={builds}
        status={status}
        onStatusChange={(next) => {
          void navigate({ search: next === 'all' ? {} : { status: next }, replace: true });
        }}
      />
    </Page>
  );
}
