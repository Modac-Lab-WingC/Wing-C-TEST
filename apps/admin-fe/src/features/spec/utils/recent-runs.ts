import type { RecentRun } from '@/features/spec/types/spec';

const RUNS_KEY = 'wing.taskApi.recentRuns';
const LABELS_KEY = 'wing.taskApi.postingLabels';
const MAX_RUNS = 10;
const MAX_LABELS = 200;

function readJson(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function isRecentRun(value: unknown): value is RecentRun {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const { runId, postingId, at } = value as Partial<RecentRun>;
  return typeof runId === 'string' && typeof postingId === 'string' && typeof at === 'string';
}

function readLabels(): Record<string, string> {
  const stored = readJson(LABELS_KEY);
  return typeof stored === 'object' && stored !== null ? (stored as Record<string, string>) : {};
}

export function loadRecentRuns(): RecentRun[] {
  const stored = readJson(RUNS_KEY);
  return Array.isArray(stored) ? stored.filter(isRecentRun) : [];
}

export function rememberRun(runId: string, postingId: string, at: string): void {
  const others = loadRecentRuns().filter((run) => run.runId !== runId);
  writeJson(RUNS_KEY, [{ runId, postingId, at }, ...others].slice(0, MAX_RUNS));
}

export function rememberPostingLabel(postingId: string, label: string): void {
  if (postingId === '' || label === '') {
    return;
  }
  const entries = Object.entries({ ...readLabels(), [postingId]: label });
  writeJson(LABELS_KEY, Object.fromEntries(entries.slice(-MAX_LABELS)));
}

export function postingLabelOf(postingId: string): string {
  return readLabels()[postingId] ?? postingId;
}
