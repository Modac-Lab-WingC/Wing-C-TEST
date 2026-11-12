import { Injectable } from '@nestjs/common';

import type { ReportSessionRecord, ReportSessionRecords } from '#domain/entity/report/report-record.entity.js';
import type { ReportRecordRepository } from '#domain/repository/report/report-record.repository.js';
import { SAMPLE_REPORT_RECORDS } from '#infrastructure/report/sample-report-records.js';

@Injectable()
export class SampleReportRecordRepository implements ReportRecordRepository {
  listSessions(): Promise<ReportSessionRecord[]> {
    return Promise.resolve(SAMPLE_REPORT_RECORDS.map((records) => records.session));
  }

  findSessionRecords(sessionId: string): Promise<ReportSessionRecords | null> {
    return Promise.resolve(SAMPLE_REPORT_RECORDS.find((records) => records.session.sessionId === sessionId) ?? null);
  }
}
