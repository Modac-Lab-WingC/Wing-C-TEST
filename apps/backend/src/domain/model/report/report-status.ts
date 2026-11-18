import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';

export type ReportStatus = 'in_progress' | 'submitted' | 'scored' | 'confirmed';

export function decideReportStatus(session: ReportSessionRecord, scored: boolean, confirmed: boolean): ReportStatus {
  if (session.finishedAt === null) {
    return 'in_progress';
  }
  if (confirmed) {
    return 'confirmed';
  }
  return scored ? 'scored' : 'submitted';
}
