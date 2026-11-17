import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';

import type { AssistantHistoryEntry } from '#application/service/assistant/assistant-session-gateway.js';
import { AssistantService, type AssistantReply } from '#application/service/assistant/assistant.service.js';
import { parseAssistantChatBody } from '#presentation/dto/assistant/assistant-chat.dto.js';
import { ExamSessionTokenGuard } from '#presentation/guard/exam/exam-session-token.guard.js';

import { mapExamErrors } from '../exam/exam-http-error.js';

@Controller('exam-sessions/:sessionId/assistant')
@UseGuards(ExamSessionTokenGuard)
export class AssistantController {
  constructor(private readonly assistant: AssistantService) {}

  @Get()
  history(@Param('sessionId') sessionId: string): Promise<AssistantHistoryEntry[]> {
    return mapExamErrors(() => this.assistant.history(sessionId));
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  chat(@Param('sessionId') sessionId: string, @Body() body: unknown): Promise<AssistantReply> {
    const request = parseAssistantChatBody(body);
    return mapExamErrors(() => this.assistant.chat(sessionId, request));
  }
}
