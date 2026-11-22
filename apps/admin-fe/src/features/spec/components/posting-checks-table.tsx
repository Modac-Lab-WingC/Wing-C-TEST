import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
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
    <TableRow className={cn('align-top', check.status === 'posting_only' && 'text-muted-foreground')}>
      <TableCell className="whitespace-normal">
        {check.label}
        {check.primary === false && <span className="ml-1 text-xs text-muted-foreground">보조</span>}
      </TableCell>
      <TableCell>
        {PLACE_LABEL[check.status]}
        {check.downgraded && <span className="ml-1 text-xs text-muted-foreground">승인자가 내림</span>}
      </TableCell>
      <TableCell className="whitespace-normal">
        <SourceCell check={check} />
      </TableCell>
      <TableCell className="whitespace-normal">
        {check.check_label ? CHECK_LABEL[check.check_label] : <span className="text-muted-foreground">확인 안 됨</span>}
      </TableCell>
      <TableCell className="font-mono text-xs whitespace-normal">
        {claimIds.length > 0 ? claimIds.join(', ') : <Dash />}
      </TableCell>
      <TableCell className="whitespace-normal">{check.role ? CLAIM_ROLE_LABEL[check.role] : <Dash />}</TableCell>
    </TableRow>
  );
}

export function PostingChecksTable({ checks }: { checks: PostingCheck[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            {['공고 역량', '대조', '경로', '확인 판정', '근거 주장', '역할'].map((head) => (
              <TableHead key={head}>{head}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {checks.map((check) => (
            <CheckRow key={check.competency_id} check={check} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ClaimsToVerifyTable({ claims }: { claims: NonNullable<ComparisonBrief['claims_to_verify']> }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>주장</TableHead>
            <TableHead className="text-right">점수</TableHead>
            <TableHead>왜 검증하나</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {claims.map((claim) => (
            <TableRow key={claim.claim_id}>
              <TableCell className="font-mono text-xs whitespace-normal">{claim.claim_id}</TableCell>
              <TableCell className="text-right whitespace-normal tabular-nums">
                {claim.score.toFixed(SCORE_DIGITS)}
              </TableCell>
              <TableCell className="whitespace-normal">{(claim.reasons ?? []).join(' · ')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
