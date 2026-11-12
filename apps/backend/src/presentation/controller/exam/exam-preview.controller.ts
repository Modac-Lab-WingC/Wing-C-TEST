import { Controller, Delete, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';

import { ExamPreviewService, type PreviewView } from '#application/service/exam/exam-preview.service.js';

import { mapExamErrors } from './exam-http-error.js';

@Controller('exam-sessions/:sessionId/preview')
export class ExamPreviewController {
  constructor(private readonly previews: ExamPreviewService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  start(@Param('sessionId') sessionId: string): Promise<PreviewView> {
    return mapExamErrors(() => this.previews.start(sessionId));
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async stop(@Param('sessionId') sessionId: string): Promise<void> {
    await mapExamErrors(() => this.previews.stop(sessionId));
  }
}
