import { useState } from 'react';

import type { ListFilters, SortKey, SortState } from '@/features/report/types/candidate-list';
import type { CandidateSummary, ReportStatus } from '@/features/report/types/report';
import {
  collectCriterionColumns,
  DEFAULT_FILTERS,
  filterSummaries,
  nextSortState,
  sortSummaries,
} from '@/features/report/utils/candidate-list-view';
import { usePagination } from '@/shared/hooks/use-pagination';

export type StatusFilter = ReportStatus | 'all';

export function useCandidateListView(
  summaries: CandidateSummary[],
  status: StatusFilter,
  onStatusChange: (status: StatusFilter) => void,
) {
  const [localFilters, setFilters] = useState<ListFilters>(DEFAULT_FILTERS);
  const filters: ListFilters = { ...localFilters, status };
  const [sort, setSort] = useState<SortState>(null);

  const columns = collectCriterionColumns(summaries);
  const rows = sortSummaries(filterSummaries(summaries, filters), sort);
  const pagination = usePagination(rows, JSON.stringify({ filters, sort }));

  const changeFilters = ({ status: nextStatus, ...patch }: Partial<ListFilters>) => {
    if (nextStatus !== undefined) {
      onStatusChange(nextStatus);
    }
    setFilters((previous) => ({ ...previous, ...patch }));
  };

  const toggleSort = (key: SortKey) => {
    setSort((previous) => nextSortState(previous, key));
  };

  const reset = () => {
    onStatusChange('all');
    setFilters(DEFAULT_FILTERS);
    setSort(null);
  };

  return { filters, sort, columns, pagination, changeFilters, toggleSort, reset };
}
