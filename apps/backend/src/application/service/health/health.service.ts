import { Injectable } from '@nestjs/common';

import { evaluateHealth, type HealthSnapshot } from '#domain/model/health/health-status.js';

@Injectable()
export class HealthService {
  check(): HealthSnapshot {
    return evaluateHealth(process.uptime());
  }
}
