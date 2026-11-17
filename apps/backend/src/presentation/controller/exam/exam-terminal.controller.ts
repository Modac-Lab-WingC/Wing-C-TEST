import { Body, Controller, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';

import { ExamTerminalService } from '#application/service/exam/exam-terminal.service.js';
import type { TerminalResult } from '#domain/model/exam/terminal-commands.js';
import { readBodyString } from '#presentation/dto/exam/exam-body.dto.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from './exam-http-error.js';

const MAX_COMMAND_LENGTH = 200;

@Controller('exam-sessions/:sessionId/terminal')
@UseGuards(ExamSessionTokenGuard)
export class ExamTerminalController {
  constructor(private readonly terminal: ExamTerminalService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  run(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<TerminalResult> {
    const command = readBodyString(body, 'command', MAX_COMMAND_LENGTH);
    return mapExamErrors(() => this.terminal.run(sessionId, command));
  }
}
