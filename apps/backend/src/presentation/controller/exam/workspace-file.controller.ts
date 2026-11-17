import { Body, Controller, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';

import { WorkspaceFileOperationsService } from '#application/service/exam/workspace-file-operations.service.js';
import { readBodyString } from '#presentation/dto/exam/exam-body.dto.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from './exam-http-error.js';

const MAX_PATH_LENGTH = 300;

@Controller('exam-sessions/:sessionId/files')
@UseGuards(ExamSessionTokenGuard)
export class WorkspaceFileController {
  constructor(private readonly operations: WorkspaceFileOperationsService) {}

  @Post('reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reset(@Param('sessionId') sessionId: string): Promise<void> {
    await mapExamErrors(() => this.operations.reset(sessionId));
  }

  @Post('create')
  @HttpCode(HttpStatus.NO_CONTENT)
  async create(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<void> {
    const path = readBodyString(body, 'path', MAX_PATH_LENGTH);
    await mapExamErrors(() => this.operations.create(sessionId, path));
  }

  @Post('delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<void> {
    const path = readBodyString(body, 'path', MAX_PATH_LENGTH);
    await mapExamErrors(() => this.operations.remove(sessionId, path));
  }

  @Post('move')
  @HttpCode(HttpStatus.NO_CONTENT)
  async move(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<void> {
    const from = readBodyString(body, 'from', MAX_PATH_LENGTH);
    const to = readBodyString(body, 'to', MAX_PATH_LENGTH);
    await mapExamErrors(() => this.operations.move(sessionId, from, to));
  }

  @Post('copy')
  @HttpCode(HttpStatus.NO_CONTENT)
  async copy(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<void> {
    const from = readBodyString(body, 'from', MAX_PATH_LENGTH);
    const to = readBodyString(body, 'to', MAX_PATH_LENGTH);
    await mapExamErrors(() => this.operations.copy(sessionId, from, to));
  }
}
