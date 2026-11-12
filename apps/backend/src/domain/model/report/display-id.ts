import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';

const DISPLAY_NUMBER_WIDTH = 2;

export function orderSessionIdsByStart(sessions: readonly ReportSessionRecord[]): string[] {
  return [...sessions]
    .sort((left, right) => left.startedAt.getTime() - right.startedAt.getTime())
    .map((session) => session.sessionId);
}

export function formatDisplayId(displayNumber: number): string {
  return `C-${String(displayNumber).padStart(DISPLAY_NUMBER_WIDTH, '0')}`;
}
