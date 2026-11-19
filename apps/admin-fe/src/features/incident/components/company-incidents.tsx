import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { listIncidents } from '@/features/incident/api/incidents';
import { IncidentListTable } from '@/features/incident/components/incident-list-table';
import { INCIDENT_STATUSES, INCIDENT_STATUS_LABEL } from '@/features/incident/constants/incident-fields';
import type { IncidentList, IncidentStatus } from '@/features/incident/types/incident';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { PageSection, Placeholder } from '@/shared/ui/page-section';

type StatusFilter = 'all' | IncidentStatus;

const STATUS_CHOICES: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: '전체' },
  ...INCIDENT_STATUSES.map((status) => ({ value: status, label: INCIDENT_STATUS_LABEL[status] })),
];

function IncidentBody({ companyId, list }: { companyId: string; list: IncidentList }) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  if (list.kind === 'unavailable') {
    return (
      <Placeholder>P1 에 회사 사례 기능이 아직 배포되지 않았습니다. 배포되면 이 자리에 목록이 보입니다.</Placeholder>
    );
  }
  const items = filter === 'all' ? list.items : list.items.filter((item) => item.status === filter);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceButtons<StatusFilter> label="상태" choices={STATUS_CHOICES} value={filter} onChange={setFilter} />
        <span className="text-xs text-muted-foreground">
          {items.length} / {list.items.length}
        </span>
      </div>
      <IncidentListTable companyId={companyId} items={items} />
    </>
  );
}

export function CompanyIncidents({ companyId }: { companyId: string }) {
  const incidents = useAsyncResource(`incidents:${companyId}`, () => listIncidents(companyId));
  const pending = incidents.data?.kind === 'ok' ? incidents.data.items.filter((i) => i.status === 'pending').length : 0;
  return (
    <PageSection
      id="company-incidents"
      title="회사 결정적 사건 (회사 사례)"
      aside={pending > 0 ? `검토 대기 ${String(pending)}건` : undefined}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          공유 승인된 사례는 이 회사의 새 공고 과제에만 쓰입니다. 로그인이 없어 회사 구분은 화면에서 고른 회사 기준이며
          보안 칸막이가 아닙니다.
        </span>
        <Button asChild size="sm">
          <Link to="/companies/$companyId/incidents/new" params={{ companyId }}>
            새 사례 등록
          </Link>
        </Button>
      </div>
      {incidents.error !== null && <p className="text-sm text-destructive">{incidents.error}</p>}
      {incidents.loading && <Placeholder>불러오는 중…</Placeholder>}
      {incidents.data !== null && <IncidentBody companyId={companyId} list={incidents.data} />}
    </PageSection>
  );
}
