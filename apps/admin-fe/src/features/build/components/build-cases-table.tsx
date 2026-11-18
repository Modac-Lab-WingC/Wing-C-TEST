import { cn } from '@wing/ui/lib/utils';

import type { BuildCases, CaseView } from '@/features/build/types/build';
import {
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

function ResultCell({ cell }: { cell: CaseCell | null }) {
  if (cell === null) {
    return <td className="px-3 py-2 text-muted-foreground">–</td>;
  }
  return (
    <td title={cell.message} className={cn('px-3 py-2 whitespace-nowrap', !cell.good && 'text-destructive')}>
      {cell.label}
    </td>
  );
}

function CaseDescription({ caseView }: { caseView: CaseView }) {
  if (caseView.kind !== 'hidden') {
    return <>{caseView.expect}</>;
  }
  const setup = caseView.setup ?? [];
  return (
    <div className="flex flex-col gap-0.5">
      {caseView.scenario && <span>{caseView.scenario}</span>}
      <span>
        <b className="font-semibold">통과:</b> {caseView.expect}
      </span>
      {caseView.intended_reason && (
        <span className="text-xs text-muted-foreground">
          의도한 실패 사유 <span className="font-mono">{caseView.intended_reason}</span>
        </span>
      )}
      {setup.length > 0 && <span className="text-xs text-muted-foreground">하네스 준비: {setup.join(' · ')}</span>}
    </div>
  );
}

function CaseRow({ cases, caseView, targets }: { cases: BuildCases; caseView: CaseView; targets: string[] }) {
  return (
    <tr className="border-b align-top last:border-b-0">
      <td className="px-3 py-2">
        <div className="font-mono font-medium">{caseView.id}</div>
        <div className="text-xs text-muted-foreground">
          {[kindLabel(caseView.kind), caseView.ac_id, caseView.trap_id].filter(Boolean).join(' · ')}
        </div>
      </td>
      <td className="px-3 py-2">
        <CaseDescription caseView={caseView} />
      </td>
      {targets.map((target) => (
        <ResultCell key={target} cell={caseCell(cases, target, caseView)} />
      ))}
    </tr>
  );
}

function UnmatchedRow({ cases, result, targets }: { cases: BuildCases; result: UnmatchedResult; targets: string[] }) {
  return (
    <tr className="border-b align-top last:border-b-0">
      <td className="px-3 py-2">
        <div className="font-mono font-medium">{result.id}</div>
        <div className="text-xs text-muted-foreground">{kindLabel(result.kind)} · 계약 id 없음</div>
      </td>
      <td className="px-3 py-2 text-muted-foreground">–</td>
      {targets.map((target) => (
        <ResultCell key={target} cell={unmatchedCell(cases, target, result.id)} />
      ))}
    </tr>
  );
}

export function BuildCasesTable({ cases }: { cases: BuildCases }) {
  const targets = hasCaseResults(cases) ? resultTargets(cases) : [];
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">케이스</th>
            <th className="px-3 py-2 font-medium">무엇을 확인하나</th>
            {targets.map((target) => (
              <th key={target} className="px-3 py-2 font-medium">
                {target}
                <div className="font-normal">{TARGET_KIND_LABEL[targetKindOf(target)]}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cases.cases.map((caseView) => (
            <CaseRow key={caseView.id} cases={cases} caseView={caseView} targets={targets} />
          ))}
          {targets.length > 0 &&
            unmatchedResults(cases).map((result) => (
              <UnmatchedRow key={result.id} cases={cases} result={result} targets={targets} />
            ))}
        </tbody>
      </table>
    </div>
  );
}
