import { getBuilds } from '@/features/build/api/get-builds';
import { RUNNING_BUILD_STATUSES } from '@/features/build/constants/build-labels';
import type { BuildSummary } from '@/features/build/types/build';
import { getReportSummaries } from '@/features/report/api/get-reports';
import type { CandidateSummary } from '@/features/report/types/report';
import { getRunItems, labelRuns } from '@/features/spec/api/runs';
import type { RecentRunRow, RunListItem } from '@/features/spec/types/spec';
import { messageOf } from '@/shared/utils/error-message';

const QUEUE_SIZE = 5;

export type Loaded<T> = { ok: true; items: T[] } | { ok: false; message: string };

export interface DashboardData {
  builds: Loaded<BuildSummary>;
  runs: Loaded<RunListItem>;
  approvalRows: RecentRunRow[];
  reports: Loaded<CandidateSummary>;
}

function settle<T>(result: PromiseSettledResult<T[]>, fallback: string): Loaded<T> {
  return result.status === 'fulfilled'
    ? { ok: true, items: result.value }
    : { ok: false, message: messageOf(result.reason, fallback) };
}

export async function loadDashboard(): Promise<DashboardData> {
  const [builds, runs, reports] = await Promise.allSettled([getBuilds(), getRunItems(), getReportSummaries()]);
  const loadedRuns = settle(runs, '명세 실행을 불러오지 못했습니다.');
  const approvalRows = loadedRuns.ok ? await labelRuns(approvalQueue(loadedRuns.items)).catch(() => []) : [];
  return {
    builds: settle(builds, '빌드를 불러오지 못했습니다.'),
    runs: loadedRuns,
    approvalRows,
    reports: settle(reports, '지원자를 불러오지 못했습니다.'),
  };
}

export function countOf<T>(loaded: Loaded<T>, predicate: (item: T) => boolean): number | null {
  return loaded.ok ? loaded.items.filter(predicate).length : null;
}

export function countLabel<T>(loaded: Loaded<T>, predicate: (item: T) => boolean): string {
  return String(countOf(loaded, predicate) ?? '–');
}

export function totalOf<T>(loaded: Loaded<T>): string {
  return loaded.ok ? String(loaded.items.length) : '–';
}

function byNewest<T>(at: (item: T) => string | null | undefined) {
  return (a: T, b: T) => (at(b) ?? '').localeCompare(at(a) ?? '');
}

export function reviewQueue(builds: BuildSummary[]): BuildSummary[] {
  return builds
    .filter((build) => build.status === 'review')
    .sort(byNewest((build) => build.created_at))
    .slice(0, QUEUE_SIZE);
}

export function approvalQueue(runs: RunListItem[]): RunListItem[] {
  return runs
    .filter((run) => run.status === 'awaiting_approval')
    .sort(byNewest((run) => run.started_at))
    .slice(0, QUEUE_SIZE);
}

export function confirmQueue(reports: CandidateSummary[]): CandidateSummary[] {
  return reports.filter((report) => report.status === 'scored').slice(0, QUEUE_SIZE);
}

export function isRunningBuild(build: BuildSummary): boolean {
  return (RUNNING_BUILD_STATUSES as readonly string[]).includes(build.status);
}
