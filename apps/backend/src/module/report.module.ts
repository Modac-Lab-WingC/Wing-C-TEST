import { Module } from '@nestjs/common';

import { ReportService } from '#application/service/report/report.service.js';
import { REPORT_EXAM_INFO_REPOSITORY } from '#domain/repository/report/report-exam-info.repository.js';
import { REPORT_RECORD_REPOSITORY } from '#domain/repository/report/report-record.repository.js';
import { SampleReportExamInfoRepository } from '#infrastructure/report/sample-report-exam-info.repository.js';
import { SampleReportRecordRepository } from '#infrastructure/report/sample-report-record.repository.js';
import { ReportController } from '#presentation/controller/report/report.controller.js';

@Module({
  controllers: [ReportController],
  providers: [
    { provide: REPORT_RECORD_REPOSITORY, useClass: SampleReportRecordRepository },
    { provide: REPORT_EXAM_INFO_REPOSITORY, useClass: SampleReportExamInfoRepository },
    ReportService,
  ],
})
export class ReportModule {}
