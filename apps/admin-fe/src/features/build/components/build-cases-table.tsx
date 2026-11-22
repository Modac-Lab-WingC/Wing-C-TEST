import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { cn } from '@wing/ui/lib/utils';

import type { BuildCases, CaseView } from '@/features/build/types/build';
import {
  acceptanceOf,
  type CaseCell,
  caseCell,
  hasCaseResults,
  resultTargets,
  type UnmatchedResult,
  unmatchedCell,
  unmatchedResults,
} from '@/features/build/utils/case-results';
import { TARGET_KIND_LABEL, targetKindOf } from '@/features/build/utils/verify-targets';

function kindLabel(kind: string): string {
  return kind === 'hidden' ? '숨은' : '공개';
}

function cellText(cell: CaseCell): string {
  if (cell.good) {
    return cell.passed ? '통과' : '실패 (정상)';
  }
  return cell.passed ? '통과 — 떨어져야 함' : '실패';
}

function ResultCell({ cell }: { cell: CaseCell | null }) {
  if (cell === null) {
    return <TableCell className="align-top text-muted-foreground">–</TableCell>;
  }
  return (
    <TableCell
      title={cell.message}
      className={cn(
        'align-top whitespace-normal',
        !cell.good && 'bg-destructive/10 font-medium text-destructive',
        cell.good && !cell.passed && 'text-muted-foreground',
      )}
    >
      <div>{cellText(cell)}</div>
      {!cell.passed && cell.reason && (
        <div className="font-mono text-xs font-normal">
          {cell.intended ? `의도한 사유 ${cell.reason}` : cell.reason}
        </div>
      )}
    </TableCell>
  );
}

function CaseDescription({ cases, caseView }: { cases: BuildCases; caseView: CaseView }) {
  const acceptance = acceptanceOf(cases, caseView.ac_id);
  const setup = caseView.setup ?? [];
  return (
    <div className="flex flex-col gap-1">
      {caseView.kind === 'hidden' && caseView.scenario && <span>{caseView.scenario}</span>}
      <span>
        {caseView.kind === 'hidden' && <b className="font-semibold">통과 조건: </b>}
        {caseView.expect}
      </span>
      {acceptance && (
        <span className="rounded-md bg-muted/60 px-2 py-1 text-xs">
          <span className="font-mono text-muted-foreground">{acceptance.ac_id}</span> 수용 기준 — {acceptance.text}
        </span>
      )}
      {setup.length > 0 && <span className="text-xs text-muted-foreground">하네스 준비: {setup.join(' · ')}</span>}
    </div>
  );
}

function CaseRow({ cases, caseView, targets }: { cases: BuildCases; caseView: CaseView; targets: string[] }) {
  return (
    <TableRow className="align-top hover:bg-transparent">
      <TableCell className="align-top whitespace-normal">
        <div className="font-mono font-medium break-all">{caseView.id}</div>
        <div className="text-xs text-muted-foreground">
          {[kindLabel(caseView.kind), caseView.trap_id ? `함정 ${caseView.trap_id}` : null].filter(Boolean).join(' · ')}
        </div>
      </TableCell>
      <TableCell className="align-top whitespace-normal">
        <CaseDescription cases={cases} caseView={caseView} />
      </TableCell>
      {targets.map((target) => (
        <ResultCell key={target} cell={caseCell(cases, target, caseView)} />
      ))}
    </TableRow>
  );
}

function UnmatchedRow({ cases, result, targets }: { cases: BuildCases; result: UnmatchedResult; targets: string[] }) {
  return (
    <TableRow className="align-top hover:bg-transparent">
      <TableCell className="align-top whitespace-normal">
        <div className="font-mono font-medium break-all">{result.id}</div>
        <div className="text-xs text-muted-foreground">{kindLabel(result.kind)}</div>
      </TableCell>
      <TableCell className="align-top text-xs whitespace-normal text-muted-foreground">
        계약에 없는 테스트 (구현 쪽 테스트 클래스)
      </TableCell>
      {targets.map((target) => (
        <ResultCell key={target} cell={unmatchedCell(cases, target, result.id)} />
      ))}
    </TableRow>
  );
}

function TargetHead({ target }: { target: string }) {
  const kind = targetKindOf(target);
  return (
    <TableHead className="whitespace-normal">
      {TARGET_KIND_LABEL[kind]}
      {kind === 'accepted' && <span className="ml-1 font-mono">{target}</span>}
    </TableHead>
  );
}

export function BuildCasesTable({ cases }: { cases: BuildCases }) {
  const targets = hasCaseResults(cases) ? resultTargets(cases) : [];
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table className="min-w-[40rem] table-fixed">
        <colgroup>
          <col className="w-20" />
          <col />
          {targets.map((target) => (
            <col key={target} className="w-20" />
          ))}
        </colgroup>
        <TableHeader className="bg-muted/40 text-xs">
          <TableRow>
            <TableHead className="whitespace-normal">케이스</TableHead>
            <TableHead className="whitespace-normal">무엇을 확인하나</TableHead>
            {targets.map((target) => (
              <TargetHead key={target} target={target} />
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {cases.cases.map((caseView) => (
            <CaseRow key={caseView.id} cases={cases} caseView={caseView} targets={targets} />
          ))}
          {targets.length > 0 &&
            unmatchedResults(cases).map((result) => (
              <UnmatchedRow key={result.id} cases={cases} result={result} targets={targets} />
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
