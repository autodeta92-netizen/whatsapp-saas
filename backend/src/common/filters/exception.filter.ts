import {
  Catch,
  ExceptionFilter,
  ArgumentsHost,
  HttpStatus,
  Logger,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AppException } from '../exceptions';
import { createErrorResponse } from '../response';

type RequestWithId = Request & { requestId?: string };

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal Server Error';
    let code = 'INTERNAL_ERROR';

    if (exception instanceof AppException) {
      statusCode = exception.statusCode;
      message = exception.message;
      code = exception.code;
    } else if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const responsePayload = exception.getResponse() as
        | string
        | { message?: string | string[]; code?: string };

      if (typeof responsePayload === 'string') {
        message = responsePayload;
      } else if (Array.isArray(responsePayload?.message)) {
        message = responsePayload.message.join(', ');
      } else if (typeof responsePayload?.message === 'string') {
        message = responsePayload.message;
      } else {
        message = exception.message;
      }

      code =
        typeof responsePayload === 'object' && responsePayload?.code
          ? responsePayload.code
          : 'HTTP_EXCEPTION';
    } else if (exception instanceof Error) {
      this.logger.error(`Unhandled error: ${exception.message}`, exception.stack);
      message = 'Internal Server Error';
      code = 'INTERNAL_ERROR';
    }

    const errorResponse = createErrorResponse(message, code, statusCode);

    this.logger.warn(
      `[${request.requestId || 'no-request-id'}] [${request.method}] ${request.url} - ${statusCode} - ${code}`,
    );

    response.status(statusCode).json({
      ...errorResponse,
      requestId: request.requestId,
    });
  }
}