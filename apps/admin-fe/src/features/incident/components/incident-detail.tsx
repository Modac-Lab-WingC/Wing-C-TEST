import { IncidentContentView } from '@/features/incident/components/incident-content-view';
import { IncidentRetireDialog } from '@/features/incident/components/incident-retire-dialog';
import { IncidentSharePanel } from '@/features/incident/components/incident-share-panel';
import { IncidentStatusBadge } from '@/features/incident/components/incident-status-badge';
import { useIncidentRetire } from '@/features/incident/hooks/use-incident-retire';
import { useIncidentShare } from '@/features/incident/hooks/use-incident-share';
import type { IncidentDetail as IncidentDetailData } from '@/features/incident/types/incident';
import { isContentCheck } from '@/shared/utils/content-checks';
import { formatKst } from '@/shared/utils/format-kst';
import { PageHeader } from '@/shared/ui/page';
import { PageSection } from '@/shared/ui/page-section';

function MetaLines({ incident }: { incident: IncidentDetailData }) {
  return (
    <dl className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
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
      <dd className="font-mono text-xs break-all">{incident.incident_id}</dd>
    </dl>
  );
}

export function IncidentDetail({ incident, onChanged }: { incident: IncidentDetailData; onChanged: () => void }) {
  const pending = incident.status === 'pending';
  const share = useIncidentShare(incident.incident_id, pending, onChanged);
  const retire = useIncidentRetire(incident.incident_id, onChanged);
  const retirable = pending || incident.status === 'shared';
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={incident.title}
        badges={<IncidentStatusBadge status={incident.status} />}
        meta={
          <>
            <span>{incident.sub}</span>
            <span>
              {incident.created_by} 작성 · {formatKst(incident.created_at)}
            </span>
            <span>사용 공고 {incident.used_by}</span>
          </>
        }
        actions={retirable ? <IncidentRetireDialog state={retire} pending={pending} /> : undefined}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
        <PageSection id="incident-content" title="사례 내용">
          <IncidentContentView
            content={incident.incident}
            flags={(share.share.data?.flags ?? []).filter((flag) => !isContentCheck(flag))}
          />
        </PageSection>
        <aside className="flex min-w-0 flex-col gap-4 *:shrink-0 xl:sticky xl:top-18 xl:max-h-[calc(100svh-5.5rem)] xl:overflow-y-auto">
          {pending && (
            <PageSection id="incident-share" title="공유 승인">
              <IncidentSharePanel state={share} />
            </PageSection>
          )}
          <PageSection id="incident-meta" title="정보">
            <MetaLines incident={incident} />
          </PageSection>
        </aside>
      </div>
    </div>
  );
}
