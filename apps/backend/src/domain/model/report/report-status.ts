import type { ReportSessionRecord } from '#domain/entity/report/report-record.entity.js';

export type ReportStatus = 'in_progress' | 'submitted' | 'scored' | 'confirmed';

export function decideReportStatus(session: ReportSessionRecord): ReportStatus {
  return session.finishedAt === null ? 'in_progress' : 'submitted';
}
