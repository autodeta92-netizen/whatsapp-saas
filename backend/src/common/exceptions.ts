// Common exception types
export class AppException extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR',
  ) {
    super(message);
    Object.setPrototypeOf(this, AppException.prototype);
  }
}

export class BadRequestException extends AppException {
  constructor(message: string, code: string = 'BAD_REQUEST') {
    super(message, 400, code);
    Object.setPrototypeOf(this, BadRequestException.prototype);
  }
}

export class UnauthorizedException extends AppException {
  constructor(message: string = 'Unauthorized', code: string = 'UNAUTHORIZED') {
    super(message, 401, code);
    Object.setPrototypeOf(this, UnauthorizedException.prototype);
  }
}

export class ForbiddenException extends AppException {
  constructor(message: string = 'Forbidden', code: string = 'FORBIDDEN') {
    super(message, 403, code);
    Object.setPrototypeOf(this, ForbiddenException.prototype);
  }
}

export class NotFoundException extends AppException {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    Object.setPrototypeOf(this, NotFoundException.prototype);
  }
}

export class ConflictException extends AppException {
  constructor(message: string, code: string = 'CONFLICT') {
    super(message, 409, code);
    Object.setPrototypeOf(this, ConflictException.prototype);
  }
}

export class RateLimitException extends AppException {
  constructor(message: string = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT');
    Object.setPrototypeOf(this, RateLimitException.prototype);
  }
}

export class InternalServerException extends AppException {
  constructor(message: string = 'Internal server error') {
    super(message, 500, 'INTERNAL_ERROR');
    Object.setPrototypeOf(this, InternalServerException.prototype);
  }
}