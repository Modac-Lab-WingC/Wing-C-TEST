import { Controller, Get, Param } from '@nestjs/common';

import { ReportService } from '#application/service/report/report.service.js';
import {
  type CandidateReportResponse,
  type ReportSummaryResponse,
  toCandidateReportResponse,
  toReportSummaryResponse,
} from '#presentation/dto/report/report-response.dto.js';

@Controller('admin/reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get()
  async list(): Promise<ReportSummaryResponse[]> {
    const summaries = await this.reportService.listSummaries();
    return summaries.map(toReportSummaryResponse);
  }

  @Get(':sessionId')
  async get(@Param('sessionId') sessionId: string): Promise<CandidateReportResponse> {
    return toCandidateReportResponse(await this.reportService.getReport(sessionId));
  }
}
