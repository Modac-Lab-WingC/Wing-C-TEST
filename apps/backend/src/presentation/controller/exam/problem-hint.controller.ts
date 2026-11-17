import { Controller, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';

import { ProblemHintService, type HintResult } from '#application/service/exam/problem-hint.service.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from './exam-http-error.js';

@Controller('exam-sessions/:sessionId/hints')
@UseGuards(ExamSessionTokenGuard)
export class ProblemHintController {
  constructor(private readonly hints: ProblemHintService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  use(@Param('sessionId') sessionId: string): Promise<HintResult> {
    return mapExamErrors(() => this.hints.use(sessionId));
  }
}
