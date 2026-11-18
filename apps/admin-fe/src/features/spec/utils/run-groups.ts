import { RUN_STATUS_LABEL } from '@/features/spec/constants/spec-labels';
import type { RecentRunRow, RunStatus } from '@/features/spec/types/spec';
import { type CompanyGroup, countSummary, groupByCompany } from '@/shared/utils/company-groups';

const STATUS_ORDER: readonly RunStatus[] = ['awaiting_approval', 'running', 'done', 'rejected', 'failed'];

export type RunCompanyGroup = CompanyGroup<RecentRunRow>;

export function groupRunsByCompany(rows: RecentRunRow[]): RunCompanyGroup[] {
  return groupByCompany(rows, (row) => row.run);
}

export function runStatusSummary(rows: RecentRunRow[]): string {
  return countSummary(rows, (row) => row.run.status, STATUS_ORDER, RUN_STATUS_LABEL);
}
