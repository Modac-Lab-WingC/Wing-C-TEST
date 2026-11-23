import { Tooltip, TooltipContent, TooltipTrigger } from '@wing/ui/components/tooltip';
import { Info } from 'lucide-react';

import { CandidateListFilters } from '@/features/report/components/candidate-list-filters';
import { CandidateListTable } from '@/features/report/components/candidate-list-table';
import { type StatusFilter, useCandidateListView } from '@/features/report/hooks/use-candidate-list-view';
import { REPORT_STATUSES } from '@/features/report/constants/report-labels';
import type { CandidateSummary, ReportStatus } from '@/features/report/types/report';
import { ListPagination } from '@/shared/ui/list-pagination';

interface CandidateListProps {
  summaries: CandidateSummary[];
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}

function countByStatus(summaries: CandidateSummary[]): Record<ReportStatus, number> {
  return Object.fromEntries(
    REPORT_STATUSES.map((status) => [status, summaries.filter((summary) => summary.status === status).length]),
  ) as Record<ReportStatus, number>;
}

function ScoreGuide() {
  return (
    <Tooltip>
      <TooltipTrigger className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <Info className="size-3.5" />
        점수 보는 법
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        점수는 루브릭 항목별(1~5점)이고, 확정된 지원자는 평가자가 확정한 점수입니다. 머리글을 누를 때마다 오름차순 →
        내림차순 → 원래 순서로 바뀌고, 보류·채점 전인 지원자는 항상 맨 아래에 둡니다.
      </TooltipContent>
    </Tooltip>
  );
}

export function CandidateList({ summaries, status, onStatusChange }: CandidateListProps) {
  const { filters, sort, columns, pagination, changeFilters, toggleSort, reset } = useCandidateListView(
    summaries,
    status,
    onStatusChange,
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <CandidateListFilters
          columns={columns}
          total={summaries.length}
          statusCounts={countByStatus(summaries)}
          filters={filters}
          onChange={changeFilters}
          onReset={reset}
        />
        <ScoreGuide />
      </div>
      <CandidateListTable columns={columns} rows={pagination.pageItems} sort={sort} onToggleSort={toggleSort} />
      <ListPagination pagination={pagination} unit="명" />
    </div>
  );
}
