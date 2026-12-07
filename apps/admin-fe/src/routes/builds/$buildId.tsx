import { createFileRoute } from '@tanstack/react-router';

import { getBuildPage } from '@/features/build/api/get-builds';
import { BuildDetail } from '@/features/build/components/build-detail';
import { PostingDetailToggle } from '@/features/spec/components/posting-detail';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { RouteNotFound } from '@/shared/ui/route-not-found';
import { Page } from '@/shared/ui/page';

export const Route = createFileRoute('/builds/$buildId')({
  staticData: {
    breadcrumb: () => [{ label: '빌드', to: '/builds' }, { label: '빌드 상세' }],
  },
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
    <Page>
      <BuildDetail
        key={page.loadedAt}
        page={page}
        renderPosting={(postingId) => (
          <PostingDetailToggle postingId={postingId} summary="공고 내용" className="basis-full" />
        )}
      />
    </Page>
  );
}
