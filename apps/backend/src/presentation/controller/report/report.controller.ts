import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';

import { ReportConfirmService } from '#application/service/report/report-confirm.service.js';
import { ReportService } from '#application/service/report/report.service.js';
import { ScoreConfirmationError } from '#domain/entity/report/score-confirmation.error.js';
import { readConfirmScoresRequest } from '#presentation/dto/report/confirm-scores-body.dto.js';
import {
  type CandidateReportResponse,
  type ReportSummaryResponse,
  toCandidateReportResponse,
  toReportSummaryResponse,
} from '#presentation/dto/report/report-response.dto.js';
import type {
  ConfirmationResponse,
  ConfirmedScoreResponse,
} from '#presentation/dto/report/report-score-response.dto.js';
import { toConfirmation, toConfirmedScores } from '#presentation/dto/report/report-scoring-response.dto.js';
import { ApiError } from '#presentation/filter/api-error.js';

export interface ConfirmScoresResponse {
  confirmation: ConfirmationResponse;
  confirmedScores: ConfirmedScoreResponse[];
}

function toConfirmApiError(error: unknown): unknown {
  if (!(error instanceof ScoreConfirmationError)) {
    return error;
  }
  return error.failure === 'invalid_scores'
    ? new ApiError(HttpStatus.BAD_REQUEST, 'validation_error', error.message)
    : new ApiError(HttpStatus.CONFLICT, 'conflict', error.message);
}

@Controller('admin/reports')
export class ReportController {
  constructor(
    private readonly reportService: ReportService,
    private readonly confirmService: ReportConfirmService,
  ) {}

  @Get()
  async list(): Promise<ReportSummaryResponse[]> {
    const summaries = await this.reportService.listSummaries();
    return summaries.map(toReportSummaryResponse);
  }

  @Get(':sessionId')
  async get(@Param('sessionId') sessionId: string): Promise<CandidateReportResponse> {
    return toCandidateReportResponse(await this.reportService.getReport(sessionId));
  }

  @Post(':sessionId/confirmations')
  @HttpCode(HttpStatus.CREATED)
  async confirm(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<ConfirmScoresResponse> {
    const request = readConfirmScoresRequest(body);
    try {
      const record = await this.confirmService.confirm(sessionId, request);
      return { confirmation: toConfirmation(record), confirmedScores: toConfirmedScores(record) };
    } catch (error) {
      throw toConfirmApiError(error);
    }
  }
}
