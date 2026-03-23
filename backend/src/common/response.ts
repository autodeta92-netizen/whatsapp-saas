import { HttpException, HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';

@Injectable()
export class ValidationExceptionFilter implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    next();
  }
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  code: string;
  data?: T;
  timestamp?: string;
}

export function createSuccessResponse<T>(data: T, message = 'Success', code = 'SUCCESS'): ApiResponse<T> {
  return {
    success: true,
    message,
    code,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function createErrorResponse(message: string, code: string, statusCode: number): ApiResponse<null> {
  return {
    success: false,
    message,
    code,
    timestamp: new Date().toISOString(),
  };
}