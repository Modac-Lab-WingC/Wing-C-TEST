import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, UseGuards } from '@nestjs/common';

import { ReflectionService, type ReflectionView } from '#application/service/exam/reflection.service.js';
import { MAX_REFLECTION_ANSWER_LENGTH } from '#domain/model/exam/reflection-rules.js';
import { readBodyString } from '#presentation/dto/exam/exam-body.dto.js';
import { readReflectionPosition } from '#presentation/dto/exam/reflection-body.dto.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from './exam-http-error.js';

@Controller('exam-sessions/:sessionId/reflection')
@UseGuards(ExamSessionTokenGuard)
export class ReflectionController {
  constructor(private readonly reflection: ReflectionService) {}

  @Get()
  view(@Param('sessionId') sessionId: string): Promise<ReflectionView> {
    return mapExamErrors(() => this.reflection.view(sessionId));
  }

  @Put('answers/:position')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveAnswer(
    @Param('sessionId') sessionId: string,
    @Param('position') rawPosition: string,
    @Body() body: unknown,
  ): Promise<void> {
    const position = readReflectionPosition(rawPosition);
    const answer = readBodyString(body, 'answer', MAX_REFLECTION_ANSWER_LENGTH);
    await mapExamErrors(() => this.reflection.saveAnswer(sessionId, position, answer));
  }

  @Post('complete')
  @HttpCode(HttpStatus.OK)
  complete(@Param('sessionId') sessionId: string): Promise<ReflectionView> {
    return mapExamErrors(() => this.reflection.complete(sessionId));
  }
}
