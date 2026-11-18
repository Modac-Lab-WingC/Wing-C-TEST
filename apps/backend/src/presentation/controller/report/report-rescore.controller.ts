import { Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';

import { ReportRescoreService, type RescoreStatus } from '#application/service/report/report-rescore.service.js';

export interface RescoreResponse {
  status: RescoreStatus;
}

export interface RescoreStateResponse {
  running: boolean;
}

@Controller('admin/reports')
export class ReportRescoreController {
  constructor(private readonly rescores: ReportRescoreService) {}

  @Post(':sessionId/rescore')
  @HttpCode(HttpStatus.ACCEPTED)
  async rescore(@Param('sessionId') sessionId: string): Promise<RescoreResponse> {
    return { status: await this.rescores.rescore(sessionId) };
  }

  @Get(':sessionId/rescore')
  state(@Param('sessionId') sessionId: string): RescoreStateResponse {
    return { running: this.rescores.isRunning(sessionId) };
  }
}
