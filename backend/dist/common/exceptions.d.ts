export declare class AppException extends Error {
    message: string;
    statusCode: number;
    code: string;
    constructor(message: string, statusCode?: number, code?: string);
}
export declare class BadRequestException extends AppException {
    constructor(message: string, code?: string);
}
export declare class UnauthorizedException extends AppException {
    constructor(message?: string, code?: string);
}
export declare class ForbiddenException extends AppException {
    constructor(message?: string, code?: string);
}
export declare class NotFoundException extends AppException {
    constructor(resource: string);
}
export declare class ConflictException extends AppException {
    constructor(message: string, code?: string);
}
export declare class RateLimitException extends AppException {
    constructor(message?: string);
}
export declare class InternalServerException extends AppException {
    constructor(message?: string);
}
