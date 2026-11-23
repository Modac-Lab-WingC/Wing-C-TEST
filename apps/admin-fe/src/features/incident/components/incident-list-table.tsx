import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { Badge } from '@wing/ui/components/badge';
import { Link } from '@tanstack/react-router';

import { IncidentStatusBadge } from '@/features/incident/components/incident-status-badge';
import { USED_BY_WARNING } from '@/features/incident/constants/incident-fields';
import type { IncidentSummary } from '@/features/incident/types/incident';
import { formatKst } from '@/shared/utils/format-kst';

const COLUMN_COUNT = 3;

function reasonOf(item: IncidentSummary): string | null {
  if (item.status === 'rejected') {
    return item.decision_comment ? `반려 사유: ${item.decision_comment}` : null;
  }
  if (item.status === 'retired') {
    return item.retire_reason ? `보관 사유: ${item.retire_reason}` : null;
  }
  return null;
}

function UsedBy({ count }: { count: number }) {
  if (count < USED_BY_WARNING) {
    return <span className="tabular-nums">{count}</span>;
  }
  return (
    <span className="flex items-center gap-1">
      <span className="tabular-nums">{count}</span>
      <Badge variant="outline" title="두 공고에 모두 지원한 사람은 함정과 정답을 미리 알 수 있습니다">
        새 사례 등록 권장
      </Badge>
    </span>
  );
}

function IncidentRow({ companyId, item }: { companyId: string; item: IncidentSummary }) {
  const reason = reasonOf(item);
  return (
    <TableRow className="relative cursor-pointer has-[a:focus-visible]:bg-muted/60">
      <TableCell className="whitespace-normal">
        <Link
          to="/companies/$companyId/incidents/$incidentId"
          params={{ companyId, incidentId: item.incident_id }}
          title={item.incident_id}
          className="font-medium underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
        >
          {item.title}
        </Link>
        <div className="text-xs text-muted-foreground">
          {item.sub} · 작성 {item.created_by} · {formatKst(item.created_at)}
          {item.decided_by && ` · 결정 ${item.decided_by} ${formatKst(item.decided_at)}`}
        </div>
        {reason && <div className="text-xs text-muted-foreground">{reason}</div>}
      </TableCell>
      <TableCell>
        <IncidentStatusBadge status={item.status} />
      </TableCell>
      <TableCell>
        <UsedBy count={item.used_by} />
      </TableCell>
    </TableRow>
  );
}

export function IncidentListTable({ companyId, items }: { companyId: string; items: IncidentSummary[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>사례</TableHead>
            <TableHead>상태</TableHead>
            <TableHead title="이 사례로 공통 과제가 승인된 공고 수">사용 공고</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} className="py-8 text-center whitespace-normal text-muted-foreground">
                조건에 맞는 사례가 없습니다.
              </TableCell>
            </TableRow>
          )}
          {items.map((item) => (
            <IncidentRow key={item.incident_id} companyId={companyId} item={item} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
