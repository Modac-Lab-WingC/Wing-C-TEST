import { Controller, Get, Param, Query } from '@nestjs/common';

import { EvaluationService } from '#application/service/evaluation/evaluation.service.js';
import { parseAgentLogFilter } from '#presentation/dto/evaluation/agent-log-query.dto.js';
import { type AgentLogResponse, toAgentLogResponse } from '#presentation/dto/evaluation/agent-log-response.dto.js';
import { parseEvaluationFilter } from '#presentation/dto/evaluation/evaluation-query.dto.js';
import {
  type EvaluationBundleResponse,
  type EvaluationSummaryResponse,
  toEvaluationBundleResponse,
  toEvaluationSummaryResponse,
} from '#presentation/dto/evaluation/evaluation-response.dto.js';

@Controller('admin/evaluations')
export class EvaluationController {
  constructor(private readonly evaluations: EvaluationService) {}

  @Get()
  async list(
    @Query('finishedOnly') finishedOnly: unknown,
    @Query('examId') examId: unknown,
  ): Promise<EvaluationSummaryResponse[]> {
    const summaries = await this.evaluations.list(parseEvaluationFilter(finishedOnly, examId));
    return summaries.map(toEvaluationSummaryResponse);
  }

  @Get(':sessionId')
  async get(@Param('sessionId') sessionId: string): Promise<EvaluationBundleResponse> {
    return toEvaluationBundleResponse(await this.evaluations.getBundle(sessionId));
  }

  @Get(':sessionId/logs')
  async logs(
    @Param('sessionId') sessionId: string,
    @Query('agent') agent: unknown,
    @Query('stage') stage: unknown,
  ): Promise<AgentLogResponse> {
    const filter = parseAgentLogFilter(agent, stage);
    return toAgentLogResponse(sessionId, filter, await this.evaluations.getAgentLog(sessionId, filter));
  }
}
