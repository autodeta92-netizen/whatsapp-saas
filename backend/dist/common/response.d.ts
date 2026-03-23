import { NestMiddleware } from '@nestjs/common';
export declare class ValidationExceptionFilter implements NestMiddleware {
    use(req: any, res: any, next: () => void): void;
}
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    code: string;
    data?: T;
    timestamp?: string;
}
export declare function createSuccessResponse<T>(data: T, message?: string, code?: string): ApiResponse<T>;
export declare function createErrorResponse(message: string, code: string, statusCode: number): ApiResponse<null>;
