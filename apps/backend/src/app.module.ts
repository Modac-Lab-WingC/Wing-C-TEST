import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';

import { DatabaseModule } from '#infrastructure/persistence/common/database.module.js';
import { EvaluationModule } from '#module/evaluation.module.js';
import { ExamModule } from '#module/exam.module.js';
import { HealthModule } from '#module/health.module.js';
import { ReportModule } from '#module/report.module.js';
import { UserModule } from '#module/user.module.js';
import { ApiExceptionFilter } from '#presentation/filter/api-exception.filter.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    DatabaseModule,
    HealthModule,
    UserModule,
    ExamModule,
    ReportModule,
    EvaluationModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: ApiExceptionFilter }],
})
export class AppModule {}
