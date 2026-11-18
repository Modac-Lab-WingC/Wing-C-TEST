import type { ReportStatus } from '@/features/report/types/report';

export type CriterionSortKey = `criterion:${string}`;

export type SortKey = 'displayId' | 'status' | 'resultTotal' | 'processTotal' | CriterionSortKey;

export type SortDirection = 'asc' | 'desc';

export type SortState = { key: SortKey; direction: SortDirection } | null;

export interface CriterionColumn {
  criterionId: string;
  label: string;
  shortLabel: string;
}

export interface CriterionColumns {
  result: CriterionColumn[];
  process: CriterionColumn[];
}

export interface ListFilters {
  query: string;
  status: ReportStatus | 'all';
  minimumCriterionId: string | null;
  minimumScore: number | null;
  onlyHeld: boolean;
}
