import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EvaluationService } from '#application/service/evaluation/evaluation.service.js';
import { CASE_CATALOG_READER } from '#domain/repository/evaluation/case-catalog.repository.js';
import { EVALUATION_RECORD_REPOSITORY } from '#domain/repository/evaluation/evaluation-record.repository.js';
import { REFLECTION_QUESTION_READER } from '#domain/repository/evaluation/reflection-question.repository.js';
import { EvalKitCaseReader } from '#infrastructure/evaluation/eval-kit-case.reader.js';
import { ResolvingCaseCatalogReader } from '#infrastructure/evaluation/resolving-case-catalog.reader.js';
import { TaskApiCaseClient } from '#infrastructure/evaluation/task-api-case.client.js';
import { ExamRuntimeConfig } from '#infrastructure/exam/exam-runtime.config.js';
import { TaskApiConfig } from '#infrastructure/exam/task-api.config.js';
import { ExamLogRowsLoader } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';
import { TypeOrmEvaluationRecordRepository } from '#infrastructure/persistence/evaluation/typeorm-evaluation-record.repository.js';
import { TypeOrmReflectionQuestionReader } from '#infrastructure/persistence/evaluation/typeorm-reflection-question.reader.js';
import { ExamReflectionQuestionOrmEntity } from '#infrastructure/persistence/exam/exam-reflection-question.orm-entity.js';
import { ExamTaskBuildOrmEntity } from '#infrastructure/persistence/exam/exam-task-build.orm-entity.js';
import { ExamBuildLookup } from '#infrastructure/persistence/report/exam-build-lookup.js';
import { EvaluationController } from '#presentation/controller/evaluation/evaluation.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ExamTaskBuildOrmEntity, ExamReflectionQuestionOrmEntity])],
  controllers: [EvaluationController],
  providers: [
    ExamLogRowsLoader,
    ExamBuildLookup,
    { provide: EVALUATION_RECORD_REPOSITORY, useClass: TypeOrmEvaluationRecordRepository },
    { provide: REFLECTION_QUESTION_READER, useClass: TypeOrmReflectionQuestionReader },
    ExamRuntimeConfig,
    TaskApiConfig,
    TaskApiCaseClient,
    EvalKitCaseReader,
    { provide: CASE_CATALOG_READER, useClass: ResolvingCaseCatalogReader },
    EvaluationService,
  ],
  exports: [EvaluationService],
})
export class EvaluationModule {}
