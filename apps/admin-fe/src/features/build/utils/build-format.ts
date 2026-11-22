import {
  BUILD_STATUS_LABEL,
  BUILD_STATUSES,
  CONTENT_BUILD_STATUSES,
  RUNNING_BUILD_STATUSES,
} from '@/features/build/constants/build-labels';
import type { BuildStatus } from '@/features/build/types/build';

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const BYTES_PER_KB = 1000;
const BYTES_PER_MB = 1_000_000;
const HASH_PREVIEW_LENGTH = 16;
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short' });

export function isBuildStatus(value: string): value is BuildStatus {
  return (BUILD_STATUSES as string[]).includes(value);
}

export function isRunningStatus(value: string): boolean {
  return isBuildStatus(value) && RUNNING_BUILD_STATUSES.includes(value);
}

export function hasBuildContent(value: string): boolean {
  return isBuildStatus(value) && CONTENT_BUILD_STATUSES.includes(value);
}

export function buildStatusLabel(value: string): string {
  return isBuildStatus(value) ? BUILD_STATUS_LABEL[value] : value;
}

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? DATE_TIME_FORMAT.format(new Date(iso)) : '–';
}

export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / MS_PER_SECOND));
  if (seconds < SECONDS_PER_MINUTE) {
    return `${String(seconds)}초`;
  }
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  if (minutes < MINUTES_PER_HOUR) {
    return `${String(minutes)}분 ${String(seconds % SECONDS_PER_MINUTE)}초`;
  }
  return `${String(Math.floor(minutes / MINUTES_PER_HOUR))}시간 ${String(minutes % MINUTES_PER_HOUR)}분`;
}

export function formatBytes(bytes: number): string {
  return bytes >= BYTES_PER_MB ? `${(bytes / BYTES_PER_MB).toFixed(1)} MB` : `${(bytes / BYTES_PER_KB).toFixed(1)} KB`;
}

export function formatCost(usd: number, digits: number): string {
  return `$${usd.toFixed(digits)}`;
}

export function shortHash(hash: string | null | undefined): string {
  return hash ? hash.slice(0, HASH_PREVIEW_LENGTH) : '–';
}

export function stackOf(templateRef: string | null | undefined): string {
  const name = (templateRef ?? '').split('@')[0]?.split('/').pop() ?? '';
  return name === '' ? '–' : name;
}

const DECISION_STATUSES: readonly string[] = ['review', 'failed'];

export function hasBuildDecision(status: string): boolean {
  return DECISION_STATUSES.includes(status);
}
