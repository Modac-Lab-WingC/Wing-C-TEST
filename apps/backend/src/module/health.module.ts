import { Module } from '@nestjs/common';

import { HealthService } from '#application/service/health/health.service.js';
import { HealthController } from '#presentation/controller/health/health.controller.js';

@Module({
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
