import { BadRequestException, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';

import { ExamNotFoundError } from '#domain/entity/exam/exam-not-found.error.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import { ExamRunFailedError } from '#domain/entity/exam/exam-run-failed.error.js';
import { ExamSessionNotFoundError } from '#domain/entity/exam/exam-session-not-found.error.js';

const logger = new Logger('ExamHttpError');

export function toExamHttpError(error: unknown): unknown {
  if (error instanceof ExamNotFoundError || error instanceof ExamSessionNotFoundError) {
    return new NotFoundException(error.message);
  }
  if (error instanceof ExamRuleViolationError) {
    return new BadRequestException(error.message);
  }
  if (error instanceof ExamRunFailedError) {
    logger.error(error.message);
    return new ServiceUnavailableException(error.userMessage);
  }
  return error;
}

export async function mapExamErrors<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    throw toExamHttpError(error);
  }
}
