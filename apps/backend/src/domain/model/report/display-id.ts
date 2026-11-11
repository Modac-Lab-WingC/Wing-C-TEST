import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';

const DISPLAY_NUMBER_WIDTH = 2;

export function assignDisplayIds(sessions: readonly ReportSessionRecord[]): Map<string, string> {
  const ordered = [...sessions].sort((left, right) => left.startedAt.getTime() - right.startedAt.getTime());
  return new Map(
    ordered.map((session, index) => [session.sessionId, `C-${String(index + 1).padStart(DISPLAY_NUMBER_WIDTH, '0')}`]),
  );
}
