import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common';

import { ExamService } from '#application/service/exam/exam.service.js';
import { ExamRunService, type SubmissionReceipt } from '#application/service/exam/exam-run.service.js';
import type { ExamSessionView } from '#application/service/exam/exam-views.js';
import {
  FacilitatorService,
  type MaterialResult,
  type QuestionResult,
} from '#application/service/exam/facilitator.service.js';
import { WorkspaceService, type WorkspaceFileEntry } from '#application/service/exam/workspace.service.js';
import type { TerminalResult } from '#domain/model/exam/terminal-commands.js';
import type { PublicCheckReportView, TestRunReport } from '#domain/model/exam/test-report.js';
import { readBodyString, readStage, readSubmitRequest } from '#presentation/dto/exam/exam-body.dto.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from './exam-http-error.js';

const MAX_ID_LENGTH = 50;
const MAX_QUESTION_LENGTH = 1000;
const MAX_PATH_LENGTH = 300;
const MAX_CONTENT_LENGTH = 200_000;
const MAX_COMMAND_LENGTH = 200;

@Controller('exam-sessions/:sessionId')
@UseGuards(ExamSessionTokenGuard)
export class ExamSessionController {
  constructor(
    private readonly exams: ExamService,
    private readonly facilitator: FacilitatorService,
    private readonly workspace: WorkspaceService,
    private readonly runs: ExamRunService,
  ) {}

  @Get()
  view(@Param('sessionId') sessionId: string): Promise<ExamSessionView> {
    return mapExamErrors(() => this.exams.view(sessionId));
  }

  @Post('materials')
  @HttpCode(HttpStatus.OK)
  requestMaterial(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<MaterialResult> {
    const materialId = readBodyString(body, 'materialId', MAX_ID_LENGTH);
    return mapExamErrors(() => this.facilitator.requestMaterial(sessionId, materialId, readStage(body)));
  }

  @Post('questions')
  @HttpCode(HttpStatus.OK)
  ask(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<QuestionResult> {
    const question = readBodyString(body, 'question', MAX_QUESTION_LENGTH);
    return mapExamErrors(() => this.facilitator.ask(sessionId, question));
  }

  @Get('files')
  files(@Param('sessionId') sessionId: string): Promise<WorkspaceFileEntry[]> {
    return mapExamErrors(() => this.workspace.list(sessionId));
  }

  @Get('file')
  readFile(
    @Param('sessionId') sessionId: string,
    @Query('path') path: string,
  ): Promise<{ path: string; content: string; editable: boolean }> {
    return mapExamErrors(() => this.workspace.read(sessionId, path));
  }

  @Put('file')
  @HttpCode(HttpStatus.NO_CONTENT)
  async writeFile(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<void> {
    const path = readBodyString(body, 'path', MAX_PATH_LENGTH);
    const content = readBodyString(body, 'content', MAX_CONTENT_LENGTH);
    await mapExamErrors(() => this.workspace.write(sessionId, path, content));
  }

  @Post('test-runs')
  @HttpCode(HttpStatus.OK)
  runTests(@Param('sessionId') sessionId: string): Promise<TestRunReport> {
    return mapExamErrors(() => this.runs.runTests(sessionId));
  }

  @Post('terminal')
  @HttpCode(HttpStatus.OK)
  runCommand(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<TerminalResult> {
    const command = readBodyString(body, 'command', MAX_COMMAND_LENGTH);
    return mapExamErrors(() => this.runs.runCommand(sessionId, command));
  }

  @Post('public-checks')
  @HttpCode(HttpStatus.OK)
  checkPublic(@Param('sessionId') sessionId: string): Promise<PublicCheckReportView> {
    return mapExamErrors(() => this.runs.checkPublic(sessionId));
  }

  @Post('submissions')
  @HttpCode(HttpStatus.OK)
  submit(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<SubmissionReceipt> {
    return mapExamErrors(() => this.runs.submit(sessionId, readSubmitRequest(body)));
  }
}
