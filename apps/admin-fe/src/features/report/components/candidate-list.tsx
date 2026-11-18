import { CandidateListFilters } from '@/features/report/components/candidate-list-filters';
import { CandidateListTable } from '@/features/report/components/candidate-list-table';
import { useCandidateListView } from '@/features/report/hooks/use-candidate-list-view';
import type { CandidateSummary } from '@/features/report/types/report';

interface CandidateListProps {
  summaries: CandidateSummary[];
}

export function CandidateList({ summaries }: CandidateListProps) {
  const { filters, sort, columns, rows, changeFilters, toggleSort, reset } = useCandidateListView(summaries);
  return (
    <div className="flex flex-col gap-3">
      <CandidateListFilters columns={columns} filters={filters} onChange={changeFilters} onReset={reset} />
      <p className="text-xs text-muted-foreground">
        {rows.length}명 / 전체 {summaries.length}명 · 점수는 루브릭 항목별(1~5점)이며, 확정된 지원자는 평가자가 확정한
        점수입니다. 머리글을 누를 때마다 오름차순 → 내림차순 → 원래 순서로 바뀌고, 보류·채점 전인 지원자는 항상 맨
        아래에 둡니다.
      </p>
      <CandidateListTable columns={columns} rows={rows} sort={sort} onToggleSort={toggleSort} />
    </div>
  );
}
