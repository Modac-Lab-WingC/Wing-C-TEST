import { createFileRoute, Link } from '@tanstack/react-router';

import { IncidentForm } from '@/features/incident/components/incident-form';

export const Route = createFileRoute('/companies/$companyId/incidents/new')({
  component: RouteComponent,
});

function RouteComponent() {
  const { companyId } = Route.useParams();
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
      <Link
        to="/companies/$companyId"
        params={{ companyId }}
        hash="company-incidents"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {companyId} 회사 사례
      </Link>
      <h1 className="text-2xl font-semibold">새 회사 사례 등록</h1>
      <IncidentForm companyId={companyId} />
    </main>
  );
}
