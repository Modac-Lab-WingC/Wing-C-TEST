import { RUN_STATUS_LABEL } from '@/features/spec/constants/spec-labels';
import type { RecentRunRow, RunStatus } from '@/features/spec/types/spec';

const UNKNOWN_COMPANY_KEY = '';
const UNKNOWN_COMPANY_LABEL = '회사 정보 없음';
const STATUS_ORDER: readonly RunStatus[] = ['awaiting_approval', 'running', 'done', 'rejected', 'failed'];

export interface CompanyGroup {
  key: string;
  company: string;
  known: boolean | null;
  rows: RecentRunRow[];
}

function newGroup(key: string, row: RecentRunRow): CompanyGroup {
  return { key, company: row.run.company ?? UNKNOWN_COMPANY_LABEL, known: row.run.company_known ?? null, rows: [] };
}

function addRow(group: CompanyGroup, row: RecentRunRow): CompanyGroup {
  const promote = row.run.company_known === true && group.known !== true;
  return {
    ...group,
    company: promote ? (row.run.company ?? group.company) : group.company,
    known: promote ? true : group.known,
    rows: [...group.rows, row],
  };
}

export function groupByCompany(rows: RecentRunRow[]): CompanyGroup[] {
  const groups = new Map<string, CompanyGroup>();
  for (const row of rows) {
    const key = row.run.company_id ?? UNKNOWN_COMPANY_KEY;
    groups.set(key, addRow(groups.get(key) ?? newGroup(key, row), row));
  }
  const ordered = [...groups.values()];
  return [
    ...ordered.filter((group) => group.key !== UNKNOWN_COMPANY_KEY),
    ...ordered.filter((group) => group.key === UNKNOWN_COMPANY_KEY),
  ];
}

export function statusSummary(rows: RecentRunRow[]): string {
  return STATUS_ORDER.flatMap((status) => {
    const count = rows.filter((row) => row.run.status === status).length;
    return count > 0 ? [`${RUN_STATUS_LABEL[status]} ${String(count)}`] : [];
  }).join(' · ');
}
