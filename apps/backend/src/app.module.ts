import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { DatabaseModule } from '#infrastructure/persistence/common/database.module.js';
import { ExamModule } from '#module/exam.module.js';
import { HealthModule } from '#module/health.module.js';
import { UserModule } from '#module/user.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    DatabaseModule,
    HealthModule,
    UserModule,
    ExamModule,
  ],
})
export class AppModule {}
