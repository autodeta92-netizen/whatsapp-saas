"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerException = exports.RateLimitException = exports.ConflictException = exports.NotFoundException = exports.ForbiddenException = exports.UnauthorizedException = exports.BadRequestException = exports.AppException = void 0;
class AppException extends Error {
    constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
        this.code = code;
        Object.setPrototypeOf(this, AppException.prototype);
    }
}
exports.AppException = AppException;
class BadRequestException extends AppException {
    constructor(message, code = 'BAD_REQUEST') {
        super(message, 400, code);
        Object.setPrototypeOf(this, BadRequestException.prototype);
    }
}
exports.BadRequestException = BadRequestException;
class UnauthorizedException extends AppException {
    constructor(message = 'Unauthorized', code = 'UNAUTHORIZED') {
        super(message, 401, code);
        Object.setPrototypeOf(this, UnauthorizedException.prototype);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends AppException {
    constructor(message = 'Forbidden', code = 'FORBIDDEN') {
        super(message, 403, code);
        Object.setPrototypeOf(this, ForbiddenException.prototype);
    }
}
exports.ForbiddenException = ForbiddenException;
class NotFoundException extends AppException {
    constructor(resource) {
        super(`${resource} not found`, 404, 'NOT_FOUND');
        Object.setPrototypeOf(this, NotFoundException.prototype);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends AppException {
    constructor(message, code = 'CONFLICT') {
        super(message, 409, code);
        Object.setPrototypeOf(this, ConflictException.prototype);
    }
}
exports.ConflictException = ConflictException;
class RateLimitException extends AppException {
    constructor(message = 'Too many requests') {
        super(message, 429, 'RATE_LIMIT');
        Object.setPrototypeOf(this, RateLimitException.prototype);
    }
}
exports.RateLimitException = RateLimitException;
class InternalServerException extends AppException {
    constructor(message = 'Internal server error') {
        super(message, 500, 'INTERNAL_ERROR');
        Object.setPrototypeOf(this, InternalServerException.prototype);
    }
}
exports.InternalServerException = InternalServerException;
//# sourceMappingURL=exceptions.js.map