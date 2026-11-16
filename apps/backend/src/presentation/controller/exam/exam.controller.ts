import { Body, Controller, Get, Headers, HttpStatus, Param, Post, Query } from '@nestjs/common';

import { ExamService } from '#application/service/exam/exam.service.js';
import { ExamStartService, type StartedExamSessionView } from '#application/service/exam/exam-start.service.js';
import type { ExamSessionView } from '#application/service/exam/exam-views.js';
import type { ExamCatalogEntry } from '#domain/entity/exam/exam-catalog.entity.js';
import { asRecord } from '#domain/model/common/json-value.js';
import { parseCandidateId } from '#presentation/dto/exam/candidate-id.dto.js';
import { EXAM_SESSION_TOKEN_HEADER, parseSessionToken } from '#presentation/dto/exam/session-token.dto.js';
import { ApiError } from '#presentation/filter/api-error.js';

import { mapExamErrors } from './exam-http-error.js';

@Controller('exams')
export class ExamController {
  constructor(
    private readonly exams: ExamService,
    private readonly starts: ExamStartService,
  ) {}

  @Get()
  list(): Promise<ExamCatalogEntry[]> {
    return mapExamErrors(() => this.exams.list());
  }

  @Get(':examId/readme')
  async readme(@Param('examId') examId: string): Promise<{ readme: string }> {
    return { readme: await mapExamErrors(() => this.exams.readme(examId)) };
  }

  @Post(':examId/sessions')
  start(@Param('examId') examId: string, @Body() body: unknown): Promise<StartedExamSessionView> {
    const candidateId = parseCandidateId(asRecord(body).candidateId);
    return mapExamErrors(() => this.starts.start(examId, candidateId));
  }

  @Get(':examId/sessions/latest')
  async latest(
    @Param('examId') examId: string,
    @Query('candidateId') candidateId: unknown,
    @Headers(EXAM_SESSION_TOKEN_HEADER) token: unknown,
  ): Promise<ExamSessionView> {
    const id = parseCandidateId(candidateId);
    const view = await mapExamErrors(() => this.exams.latest(examId, id, parseSessionToken(token)));
    if (view === null) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'session_not_found', '진행 중인 응시가 없습니다.');
    }
    return view;
  }
}
