import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { listIncidents } from '@/features/incident/api/incidents';
import { IncidentListTable } from '@/features/incident/components/incident-list-table';
import { INCIDENT_STATUSES, INCIDENT_STATUS_LABEL } from '@/features/incident/constants/incident-fields';
import type { IncidentList, IncidentSummary, IncidentStatus } from '@/features/incident/types/incident';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { Placeholder } from '@/shared/ui/page-section';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

type StatusFilter = 'all' | IncidentStatus;

function statusChoices(items: IncidentSummary[]): Array<{ value: StatusFilter; label: string }> {
  return [
    { value: 'all', label: `전체 ${String(items.length)}` },
    ...INCIDENT_STATUSES.map((status) => ({
      value: status,
      label: `${INCIDENT_STATUS_LABEL[status]} ${String(items.filter((item) => item.status === status).length)}`,
    })),
  ];
}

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
      <div className="flex flex-wrap items-center gap-2">
        <ChoiceButtons<StatusFilter>
          label="상태"
          choices={statusChoices(list.items)}
          value={filter}
          onChange={setFilter}
        />
        <Button asChild size="sm" className="ml-auto">
          <Link to="/companies/$companyId/incidents/new" params={{ companyId }}>
            새 사례 등록
          </Link>
        </Button>
      </div>
      <IncidentListTable companyId={companyId} items={items} />
    </>
  );
}

export function CompanyIncidents({ companyId }: { companyId: string }) {
  const incidents = useAsyncResource(`incidents:${companyId}`, () => listIncidents(companyId));
  return (
    <div className="flex flex-col gap-3">
      {incidents.error !== null && (
        <Notice tone="risk" title="회사 사례를 불러오지 못했습니다">
          {incidents.error}
        </Notice>
      )}
      {incidents.loading && <LoadingBlock label="회사 사례를 불러오는 중" />}
      {incidents.data !== null && <IncidentBody companyId={companyId} list={incidents.data} />}
      <p className="text-sm text-muted-foreground">
        공유 승인된 사례는 이 회사의 새 공고 과제에만 쓰입니다. 로그인이 없어 회사 구분은 화면에서 고른 회사 기준이며
        보안 칸막이가 아닙니다.
      </p>
    </div>
  );
}
