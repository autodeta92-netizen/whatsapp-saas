"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const exceptions_1 = require("../exceptions");
const response_1 = require("../response");
let GlobalExceptionFilter = class GlobalExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger('GlobalExceptionFilter');
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let statusCode = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal Server Error';
        let code = 'INTERNAL_ERROR';
        if (exception instanceof exceptions_1.AppException) {
            statusCode = exception.statusCode;
            message = exception.message;
            code = exception.code;
        }
        else if (exception instanceof common_1.HttpException) {
            statusCode = exception.getStatus();
            const responsePayload = exception.getResponse();
            if (typeof responsePayload === 'string') {
                message = responsePayload;
            }
            else if (Array.isArray(responsePayload?.message)) {
                message = responsePayload.message.join(', ');
            }
            else if (typeof responsePayload?.message === 'string') {
                message = responsePayload.message;
            }
            else {
                message = exception.message;
            }
            code =
                typeof responsePayload === 'object' && responsePayload?.code
                    ? responsePayload.code
                    : 'HTTP_EXCEPTION';
        }
        else if (exception instanceof Error) {
            this.logger.error(`Unhandled error: ${exception.message}`, exception.stack);
            message = 'Internal Server Error';
            code = 'INTERNAL_ERROR';
        }
        const errorResponse = (0, response_1.createErrorResponse)(message, code, statusCode);
        this.logger.warn(`[${request.requestId || 'no-request-id'}] [${request.method}] ${request.url} - ${statusCode} - ${code}`);
        response.status(statusCode).json({
            ...errorResponse,
            requestId: request.requestId,
        });
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=exception.filter.js.map