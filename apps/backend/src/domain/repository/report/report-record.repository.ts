import type { ReportSessionRecord, ReportSessionRecords } from '#domain/entity/report/report-record.entity.js';

export const REPORT_RECORD_REPOSITORY = Symbol('ReportRecordRepository');

export interface ReportRecordRepository {
  listSessions(): Promise<ReportSessionRecord[]>;
  findSessionRecords(sessionId: string): Promise<ReportSessionRecords | null>;
}
