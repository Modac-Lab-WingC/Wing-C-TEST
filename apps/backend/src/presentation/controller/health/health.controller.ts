import { Controller, Get } from '@nestjs/common';

import { HealthService } from '#application/service/health/health.service.js';
import type { HealthSnapshot } from '#domain/model/health/health-status.js';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  check(): HealthSnapshot {
    return this.healthService.check();
  }
}
