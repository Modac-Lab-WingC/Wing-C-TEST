import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';

export type ReportStatus = 'in_progress' | 'submitted' | 'scored' | 'confirmed';

export function decideReportStatus(session: ReportSessionRecord, scored: boolean): ReportStatus {
  if (session.finishedAt === null) {
    return 'in_progress';
  }
  return scored ? 'scored' : 'submitted';
}
