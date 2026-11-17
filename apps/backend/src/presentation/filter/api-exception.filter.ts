import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

import { ApiError, internalError } from './api-error.js';
import { toDomainApiError } from './domain-api-error.js';
import { fromHttpException, isServerErrorStatus } from './http-exception-api-error.js';

function describe(exception: unknown): string {
  if (exception instanceof Error) {
    return exception.stack ?? exception.message;
  }
  return String(exception);
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ApiExceptionFilter');

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;
    const response: unknown = host.switchToHttp().getResponse();
    if (httpAdapter.isHeadersSent(response)) {
      return;
    }
    const error = this.toApiError(exception);
    httpAdapter.reply(response, error.toBody(), error.getStatus());
  }

  private toApiError(exception: unknown): ApiError {
    if (exception instanceof ApiError) {
      return exception;
    }
    const domainError = toDomainApiError(exception);
    if (domainError !== null) {
      return domainError;
    }
    if (exception instanceof HttpException && !isServerErrorStatus(exception.getStatus())) {
      return fromHttpException(exception);
    }
    this.logger.error(describe(exception));
    return internalError();
  }
}
