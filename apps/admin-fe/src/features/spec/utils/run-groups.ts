import { RUN_STATUS_LABEL } from '@/features/spec/constants/spec-labels';
import type { RecentRunRow, RunStatus } from '@/features/spec/types/spec';
import type { Choice } from '@/shared/ui/choice-buttons';
import { type CompanyGroup, countSummary, groupByCompany } from '@/shared/utils/company-groups';

const STATUS_ORDER: readonly RunStatus[] = [
  'awaiting_approval',
  'running',
  'interrupted',
  'done',
  'rejected',
  'failed',
];

export type RunCompanyGroup = CompanyGroup<RecentRunRow>;

export function groupRunsByCompany(rows: RecentRunRow[]): RunCompanyGroup[] {
  return groupByCompany(rows, (row) => row.run);
}

export function runStatusSummary(rows: RecentRunRow[]): string {
  return countSummary(rows, (row) => row.run.status, STATUS_ORDER, RUN_STATUS_LABEL);
}

export type RunStatusFilter = RunStatus | 'all';

export const RUN_STATUS_FILTER_CHOICES: ReadonlyArray<Choice<RunStatusFilter>> = [
  { value: 'all', label: '상태 전체' },
  ...STATUS_ORDER.map((status) => ({ value: status, label: RUN_STATUS_LABEL[status] })),
];

export function matchesStatusFilter(row: RecentRunRow, filter: RunStatusFilter): boolean {
  return filter === 'all' || row.run.status === filter;
}
