import { Badge } from '@wing/ui/components/badge';
import { cn } from '@wing/ui/lib/utils';

import {
  CHECK_LABEL,
  CLAIM_ROLE_LABEL,
  PLACE_LABEL,
  SELECT_ONLY_LABEL,
  SOURCE_LABEL,
} from '@/features/spec/constants/spec-labels';
import type { ComparisonBrief, PostingCheck } from '@/features/spec/types/spec';

const SCORE_DIGITS = 1;

function Dash() {
  return <span className="text-muted-foreground">—</span>;
}

function SourceCell({ check }: { check: PostingCheck }) {
  if (check.select_only && check.status !== 'overlap') {
    return <Badge variant="outline">{SELECT_ONLY_LABEL}</Badge>;
  }
  return check.source ? <Badge variant="outline">{SOURCE_LABEL[check.source]}</Badge> : <Dash />;
}

function CheckRow({ check }: { check: PostingCheck }) {
  const claimIds = check.claim_ids ?? [];
  return (
    <tr
      className={cn('border-b align-top last:border-b-0', check.status === 'posting_only' && 'text-muted-foreground')}
    >
      <td className="px-3 py-2">
        {check.label}
        {check.primary === false && <span className="ml-1 text-xs text-muted-foreground">보조</span>}
      </td>
      <td className="px-3 py-2 whitespace-nowrap">
        {PLACE_LABEL[check.status]}
        {check.downgraded && <span className="ml-1 text-xs text-muted-foreground">승인자가 내림</span>}
      </td>
      <td className="px-3 py-2">
        <SourceCell check={check} />
      </td>
      <td className="px-3 py-2">
        {check.check_label ? CHECK_LABEL[check.check_label] : <span className="text-muted-foreground">확인 안 됨</span>}
      </td>
      <td className="px-3 py-2 font-mono text-xs">{claimIds.length > 0 ? claimIds.join(', ') : <Dash />}</td>
      <td className="px-3 py-2">{check.role ? CLAIM_ROLE_LABEL[check.role] : <Dash />}</td>
    </tr>
  );
}

const HEAD_CLASS = 'border-b bg-muted/50 text-left text-xs text-muted-foreground';

export function PostingChecksTable({ checks }: { checks: PostingCheck[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className={HEAD_CLASS}>
          <tr>
            {['공고 역량', '대조', '경로', '확인 판정', '근거 주장', '역할'].map((head) => (
              <th key={head} className="px-3 py-2 font-medium">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {checks.map((check) => (
            <CheckRow key={check.competency_id} check={check} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ClaimsToVerifyTable({ claims }: { claims: NonNullable<ComparisonBrief['claims_to_verify']> }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className={HEAD_CLASS}>
          <tr>
            <th className="px-3 py-2 font-medium">주장</th>
            <th className="px-3 py-2 text-right font-medium">점수</th>
            <th className="px-3 py-2 font-medium">왜 검증하나</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim) => (
            <tr key={claim.claim_id} className="border-b last:border-b-0">
              <td className="px-3 py-2 font-mono text-xs">{claim.claim_id}</td>
              <td className="px-3 py-2 text-right tabular-nums">{claim.score.toFixed(SCORE_DIGITS)}</td>
              <td className="px-3 py-2">{(claim.reasons ?? []).join(' · ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
