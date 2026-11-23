import { createFileRoute, useRouter } from '@tanstack/react-router';

import { getIncident } from '@/features/incident/api/incidents';
import { IncidentDetail } from '@/features/incident/components/incident-detail';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { Placeholder } from '@/shared/ui/page-section';
import { RouteNotFound } from '@/shared/ui/route-not-found';
import { Page } from '@/shared/ui/page';

export const Route = createFileRoute('/companies/$companyId/incidents/$incidentId')({
  staticData: {
    breadcrumb: (params) => [
      { label: '회사', to: '/companies' },
      {
        label: params.companyId ?? '',
        to: '/companies/$companyId',
        companyId: params.companyId ?? '',
        tab: 'incidents',
      },
      { label: '회사 사례' },
    ],
  },
  loader: async ({ params }) => ({ incident: await getIncident(params.incidentId), loadedAt: Date.now() }),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const { incident, loadedAt } = Route.useLoaderData();
  const { companyId } = Route.useParams();
  const router = useRouter();
  if (incident === null) {
    return <RouteNotFound />;
  }
  return (
    <Page>
      {incident.company_id === companyId ? (
        <IncidentDetail
          key={loadedAt}
          incident={incident}
          onChanged={() => {
            void router.invalidate();
          }}
        />
      ) : (
        <Placeholder>이 회사의 사례가 아닙니다. 회사 화면에서 사례를 다시 고르세요.</Placeholder>
      )}
    </Page>
  );
}
