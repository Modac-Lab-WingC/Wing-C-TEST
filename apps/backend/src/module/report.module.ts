import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ReportService } from '#application/service/report/report.service.js';
import { REPORT_DISPLAY_NUMBER_REPOSITORY } from '#domain/repository/report/report-display-number.repository.js';
import { REPORT_EXAM_INFO_REPOSITORY } from '#domain/repository/report/report-exam-info.repository.js';
import { REPORT_RECORD_REPOSITORY } from '#domain/repository/report/report-record.repository.js';
import { ReportDisplayNumberOrmEntity } from '#infrastructure/persistence/report/report-display-number.orm-entity.js';
import { TypeOrmReportDisplayNumberRepository } from '#infrastructure/persistence/report/typeorm-report-display-number.repository.js';
import { SampleReportExamInfoRepository } from '#infrastructure/report/sample-report-exam-info.repository.js';
import { SampleReportRecordRepository } from '#infrastructure/report/sample-report-record.repository.js';
import { ReportController } from '#presentation/controller/report/report.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ReportDisplayNumberOrmEntity])],
  controllers: [ReportController],
  providers: [
    { provide: REPORT_RECORD_REPOSITORY, useClass: SampleReportRecordRepository },
    { provide: REPORT_EXAM_INFO_REPOSITORY, useClass: SampleReportExamInfoRepository },
    { provide: REPORT_DISPLAY_NUMBER_REPOSITORY, useClass: TypeOrmReportDisplayNumberRepository },
    ReportService,
  ],
})
export class ReportModule {}
