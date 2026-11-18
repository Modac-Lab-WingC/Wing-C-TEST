import { type CompanyFields, groupByCompany } from '@/shared/utils/company-groups';

export interface CompanyActivity extends CompanyFields {
  kind: 'run' | 'build';
  status: string;
  at: string | null | undefined;
}

export interface CompanySummary {
  key: string;
  company: string;
  known: boolean | null;
  runs: number;
  awaitingRuns: number;
  builds: number;
  reviewBuilds: number;
  latestAt: string | null;
}

export interface CompanyOverview {
  companies: CompanySummary[];
  unassigned: { runs: number; builds: number };
}

function countOf(items: CompanyActivity[], kind: CompanyActivity['kind'], status?: string): number {
  return items.filter((item) => item.kind === kind && (status === undefined || item.status === status)).length;
}

function latestOf(items: CompanyActivity[]): string | null {
  const times = items.flatMap((item) => (item.at ? [item.at] : [])).sort();
  return times.at(-1) ?? null;
}

export function summarizeCompanies(activities: CompanyActivity[]): CompanyOverview {
  const groups = groupByCompany(activities, (activity) => activity);
  const summaries = groups.map((group) => ({
    key: group.key,
    company: group.company,
    known: group.known,
    runs: countOf(group.items, 'run'),
    awaitingRuns: countOf(group.items, 'run', 'awaiting_approval'),
    builds: countOf(group.items, 'build'),
    reviewBuilds: countOf(group.items, 'build', 'review'),
    latestAt: latestOf(group.items),
  }));
  const unassigned = summaries.find((summary) => summary.key === '');
  return {
    companies: summaries
      .filter((summary) => summary.key !== '')
      .sort((a, b) => (b.latestAt ?? '').localeCompare(a.latestAt ?? '')),
    unassigned: { runs: unassigned?.runs ?? 0, builds: unassigned?.builds ?? 0 },
  };
}
