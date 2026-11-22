import { createFileRoute } from '@tanstack/react-router';

import { IncidentForm } from '@/features/incident/components/incident-form';
import { Page, PageHeader } from '@/shared/ui/page';

export const Route = createFileRoute('/companies/$companyId/incidents/new')({
  staticData: {
    breadcrumb: (params) => [
      { label: '회사', to: '/companies' },
      {
        label: params.companyId ?? '',
        to: '/companies/$companyId',
        companyId: params.companyId ?? '',
        tab: 'incidents',
      },
      { label: '새 회사 사례' },
    ],
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { companyId } = Route.useParams();
  return (
    <Page width="form">
      <PageHeader
        title="새 회사 사례 등록"
        description="이 회사에서 실제로 있었던 결정적 사건을 적습니다. 등록 전에 한 번 더 보여 줍니다."
      />
      <IncidentForm companyId={companyId} />
    </Page>
  );
}
