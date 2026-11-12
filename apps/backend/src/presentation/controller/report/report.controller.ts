import { Controller, Get, NotFoundException, Param } from '@nestjs/common';

import { ReportService } from '#application/service/report/report.service.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import {
  type CandidateReportResponse,
  type ReportSummaryResponse,
  toCandidateReportResponse,
  toReportSummaryResponse,
} from '#presentation/dto/report/report-response.dto.js';

function toHttpError(error: unknown): unknown {
  if (error instanceof ReportSessionNotFoundError) {
    return new NotFoundException(error.message);
  }
  return error;
}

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
    try {
      return toCandidateReportResponse(await this.reportService.getReport(sessionId));
    } catch (error) {
      throw toHttpError(error);
    }
  }
}
