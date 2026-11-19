import { IncidentContentView } from '@/features/incident/components/incident-content-view';
import { IncidentRetireDialog } from '@/features/incident/components/incident-retire-dialog';
import { IncidentSharePanel } from '@/features/incident/components/incident-share-panel';
import { IncidentStatusBadge } from '@/features/incident/components/incident-status-badge';
import { useIncidentRetire } from '@/features/incident/hooks/use-incident-retire';
import { useIncidentShare } from '@/features/incident/hooks/use-incident-share';
import type { IncidentDetail as IncidentDetailData } from '@/features/incident/types/incident';
import { formatKst } from '@/features/incident/utils/incident-format';
import { PageSection } from '@/shared/ui/page-section';

function MetaLines({ incident }: { incident: IncidentDetailData }) {
  return (
    <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1 text-sm">
      <dt className="text-muted-foreground">직군</dt>
      <dd>{incident.sub}</dd>
      <dt className="text-muted-foreground">작성</dt>
      <dd>
        {incident.created_by} · {formatKst(incident.created_at)} · {incident.source}
      </dd>
      {incident.decided_by && (
        <>
          <dt className="text-muted-foreground">결정</dt>
          <dd>
            {incident.decided_by} · {formatKst(incident.decided_at)}
            {incident.decision_comment && ` — ${incident.decision_comment}`}
          </dd>
        </>
      )}
      {incident.retired_by && (
        <>
          <dt className="text-muted-foreground">보관</dt>
          <dd>
            {incident.retired_by} · {formatKst(incident.retired_at)}
            {incident.retire_reason && ` — ${incident.retire_reason}`}
          </dd>
        </>
      )}
      <dt className="text-muted-foreground">사용 공고</dt>
      <dd className="tabular-nums">{incident.used_by}</dd>
      <dt className="text-muted-foreground">id</dt>
      <dd className="font-mono text-xs">{incident.incident_id}</dd>
    </dl>
  );
}

export function IncidentDetail({ incident, onChanged }: { incident: IncidentDetailData; onChanged: () => void }) {
  const pending = incident.status === 'pending';
  const share = useIncidentShare(incident.incident_id, pending, onChanged);
  const retire = useIncidentRetire(incident.incident_id, onChanged);
  const retirable = pending || incident.status === 'shared';
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold">{incident.title}</h1>
        <IncidentStatusBadge status={incident.status} />
        {retirable && (
          <span className="ml-auto">
            <IncidentRetireDialog state={retire} pending={pending} />
          </span>
        )}
      </div>
      <MetaLines incident={incident} />
      {pending && (
        <PageSection id="incident-share" title="공유 승인">
          <IncidentSharePanel state={share} />
        </PageSection>
      )}
      <PageSection id="incident-content" title="사례 내용">
        <IncidentContentView content={incident.incident} flags={share.share.data?.flags ?? []} />
      </PageSection>
    </div>
  );
}
