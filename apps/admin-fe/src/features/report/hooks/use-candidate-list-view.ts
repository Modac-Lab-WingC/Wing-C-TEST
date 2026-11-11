import { useState } from 'react';

import type { ListFilters, SortKey, SortState } from '@/features/report/types/candidate-list';
import type { CandidateSummary } from '@/features/report/types/report';
import {
  collectCriterionColumns,
  DEFAULT_FILTERS,
  filterSummaries,
  nextSortState,
  sortSummaries,
} from '@/features/report/utils/candidate-list-view';

export function useCandidateListView(summaries: CandidateSummary[]) {
  const [filters, setFilters] = useState<ListFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortState>(null);

  const columns = collectCriterionColumns(summaries);
  const rows = sortSummaries(filterSummaries(summaries, filters), sort);

  const changeFilters = (patch: Partial<ListFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch }));
  };

  const toggleSort = (key: SortKey) => {
    setSort((previous) => nextSortState(previous, key));
  };

  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setSort(null);
  };

  return { filters, sort, columns, rows, changeFilters, toggleSort, reset };
}
