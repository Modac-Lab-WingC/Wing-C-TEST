import { createFileRoute, Link, useRouter } from '@tanstack/react-router';

import { getIncident } from '@/features/incident/api/incidents';
import { IncidentDetail } from '@/features/incident/components/incident-detail';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { Placeholder } from '@/shared/ui/page-section';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createFileRoute('/companies/$companyId/incidents/$incidentId')({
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
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <Link
        to="/companies/$companyId"
        params={{ companyId }}
        hash="company-incidents"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {companyId} 회사 사례
      </Link>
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
    </main>
  );
}
