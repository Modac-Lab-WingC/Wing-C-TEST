import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ReportConfirmService } from '#application/service/report/report-confirm.service.js';
import { ReportResultReader } from '#application/service/report/report-result-reader.js';
import { ReportScoreReader } from '#application/service/report/report-score-reader.js';
import { ReportService } from '#application/service/report/report.service.js';
import { REFLECTION_QUESTION_READER } from '#domain/repository/evaluation/reflection-question.repository.js';
import { REPORT_DISPLAY_NUMBER_REPOSITORY } from '#domain/repository/report/report-display-number.repository.js';
import { REPORT_EXAM_INFO_REPOSITORY } from '#domain/repository/report/report-exam-info.repository.js';
import { REPORT_HIDDEN_CASE_READER } from '#domain/repository/report/report-hidden-case.repository.js';
import { REPORT_RECORD_REPOSITORY } from '#domain/repository/report/report-record.repository.js';
import { SCORE_CONFIRMATION_REPOSITORY } from '#domain/repository/report/score-confirmation.repository.js';
import { PROCESS_SCORING_REPOSITORY } from '#domain/repository/scoring/process-scoring.repository.js';
import { ExamLogRowsLoader } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';
import { TypeOrmReflectionQuestionReader } from '#infrastructure/persistence/evaluation/typeorm-reflection-question.reader.js';
import { ExamReflectionQuestionOrmEntity } from '#infrastructure/persistence/exam/exam-reflection-question.orm-entity.js';
import { ExamTaskBuildOrmEntity } from '#infrastructure/persistence/exam/exam-task-build.orm-entity.js';
import { ExamBuildLookup } from '#infrastructure/persistence/report/exam-build-lookup.js';
import { ReportDisplayNumberOrmEntity } from '#infrastructure/persistence/report/report-display-number.orm-entity.js';
import { ScoreConfirmationOrmEntity } from '#infrastructure/persistence/report/score-confirmation.orm-entity.js';
import { TypeOrmReportDisplayNumberRepository } from '#infrastructure/persistence/report/typeorm-report-display-number.repository.js';
import { TypeOrmReportExamInfoRepository } from '#infrastructure/persistence/report/typeorm-report-exam-info.repository.js';
import { TypeOrmReportHiddenCaseReader } from '#infrastructure/persistence/report/typeorm-report-hidden-case.reader.js';
import { TypeOrmReportRecordRepository } from '#infrastructure/persistence/report/typeorm-report-record.repository.js';
import { TypeOrmScoreConfirmationRepository } from '#infrastructure/persistence/report/typeorm-score-confirmation.repository.js';
import { ProcessScoringOrmEntity } from '#infrastructure/persistence/scoring/process-scoring.orm-entity.js';
import { TypeOrmProcessScoringRepository } from '#infrastructure/persistence/scoring/typeorm-process-scoring.repository.js';
import { ReportController } from '#presentation/controller/report/report.controller.js';

import { EvaluationModule } from '#module/evaluation.module.js';
import { ExamModule } from '#module/exam.module.js';

@Module({
  imports: [
    EvaluationModule,
    ExamModule,
    TypeOrmModule.forFeature([
      ReportDisplayNumberOrmEntity,
      ExamTaskBuildOrmEntity,
      ExamReflectionQuestionOrmEntity,
      ProcessScoringOrmEntity,
      ScoreConfirmationOrmEntity,
    ]),
  ],
  controllers: [ReportController],
  providers: [
    ExamLogRowsLoader,
    ExamBuildLookup,
    { provide: REPORT_RECORD_REPOSITORY, useClass: TypeOrmReportRecordRepository },
    { provide: REPORT_EXAM_INFO_REPOSITORY, useClass: TypeOrmReportExamInfoRepository },
    { provide: REPORT_HIDDEN_CASE_READER, useClass: TypeOrmReportHiddenCaseReader },
    { provide: REPORT_DISPLAY_NUMBER_REPOSITORY, useClass: TypeOrmReportDisplayNumberRepository },
    { provide: REFLECTION_QUESTION_READER, useClass: TypeOrmReflectionQuestionReader },
    { provide: PROCESS_SCORING_REPOSITORY, useClass: TypeOrmProcessScoringRepository },
    { provide: SCORE_CONFIRMATION_REPOSITORY, useClass: TypeOrmScoreConfirmationRepository },
    ReportResultReader,
    ReportScoreReader,
    ReportConfirmService,
    ReportService,
  ],
})
export class ReportModule {}
