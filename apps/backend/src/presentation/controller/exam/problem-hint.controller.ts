import { Body, Controller, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';

import { ProblemHintService, type HintResult } from '#application/service/exam/problem-hint.service.js';
import { readBodyString } from '#presentation/dto/exam/exam-body.dto.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from './exam-http-error.js';

const MAX_SECTION_LENGTH = 100;

@Controller('exam-sessions/:sessionId/hints')
@UseGuards(ExamSessionTokenGuard)
export class ProblemHintController {
  constructor(private readonly hints: ProblemHintService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  use(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<HintResult> {
    const section = readBodyString(body, 'section', MAX_SECTION_LENGTH);
    return mapExamErrors(() => this.hints.use(sessionId, section));
  }
}
