import { Controller, Get, Param } from '@nestjs/common';

import { ReportProblemService } from '#application/service/report/report-problem.service.js';
import { mapExamErrors } from '#presentation/controller/exam/exam-http-error.js';
import {
  type ReportProblemResponse,
  toReportProblemResponse,
} from '#presentation/dto/report/report-problem-response.dto.js';

@Controller('admin/reports')
export class ReportProblemController {
  constructor(private readonly problems: ReportProblemService) {}

  @Get(':sessionId/problem')
  async get(@Param('sessionId') sessionId: string): Promise<ReportProblemResponse> {
    return toReportProblemResponse(await mapExamErrors(() => this.problems.getProblem(sessionId)));
  }
}
