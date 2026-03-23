"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const whatsapp_service_1 = require("./whatsapp.service");
const inbox_gateway_1 = require("../inbox/inbox.gateway");
const inbox_service_1 = require("../inbox/inbox.service");
const validation_schema_1 = require("../common/dtos/validation.schema");
const response_1 = require("../common/response");
const rate_limit_service_1 = require("../common/rate-limit/rate-limit.service");
const webhook_signature_interceptor_1 = require("./webhook-signature.interceptor");
const webhook_service_1 = require("./webhook.service");
const idempotency_service_1 = require("./idempotency.service");
const common_2 = require("@nestjs/common");
const exceptions_1 = require("../common/exceptions");
let WhatsappController = class WhatsappController {
    constructor(whatsappService, inboxService, inboxGateway, rateLimitService, webhookService, idempotencyService) {
        this.whatsappService = whatsappService;
        this.inboxService = inboxService;
        this.inboxGateway = inboxGateway;
        this.rateLimitService = rateLimitService;
        this.webhookService = webhookService;
        this.idempotencyService = idempotencyService;
        this.logger = new common_2.Logger('WhatsappController');
    }
    async addKey(req, body) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/whatsapp/key');
        const validatedData = (0, validation_schema_1.validateSchema)(validation_schema_1.AddWhatsAppKeyDtoSchema, body);
        const result = await this.whatsappService.addKey(req.user.orgId, validatedData.appName, validatedData.apiKey, validatedData.appId);
        return (0, response_1.createSuccessResponse)(result, 'WhatsApp key added', 'KEY_ADDED');
    }
    async sendMessage(req, body) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/whatsapp/send');
        this.rateLimitService.checkSmsLimit(req.user.userId, 1);
        const validatedData = (0, validation_schema_1.validateSchema)(validation_schema_1.SendMessageDtoSchema, body);
        const outboundMessage = await this.whatsappService.sendMessage(req.user.orgId, validatedData.to, validatedData.message);
        this.inboxGateway.emitMessage(req.user.orgId, outboundMessage);
        return (0, response_1.createSuccessResponse)(outboundMessage, 'Message queued successfully', 'MESSAGE_QUEUED');
    }
    async handleWebhook(req, payload) {
        const idempotencyKey = this.idempotencyService.generateKey(payload, 'gupshup');
        const { processed, response } = await this.idempotencyService.isProcessed(idempotencyKey);
        if (processed) {
            this.logger.debug(`Webhook ${idempotencyKey} already processed, returning cached response`);
            return response;
        }
        try {
            this.webhookService.validateWebhookEvent(payload);
            if (payload.type === 'message' && payload.payload) {
                const message = payload.payload;
                const senderPhone = message.sender?.phone;
                const messageText = message.payload?.text;
                const messageId = message.id;
                if (!senderPhone || !messageText) {
                    throw new exceptions_1.BadRequestException('Invalid message format');
                }
                const orgId = await this.whatsappService.resolveOrganizationIdFromWebhook(payload);
                try {
                    const savedMessage = await this.inboxService.saveIncomingMessage(orgId, senderPhone, messageText);
                    this.inboxGateway.emitMessage(orgId, savedMessage);
                    const successResponse = (0, response_1.createSuccessResponse)({ messageId, processed: true }, 'Webhook message processed', 'WEBHOOK_OK');
                    await this.idempotencyService.markProcessed(idempotencyKey, successResponse);
                    return successResponse;
                }
                catch (error) {
                    this.logger.error(`Error processing webhook message: ${error.message}`);
                    await this.idempotencyService.markFailed(idempotencyKey, error.message);
                    throw error;
                }
            }
            const okResponse = (0, response_1.createSuccessResponse)(null, 'Webhook received', 'WEBHOOK_OK');
            await this.idempotencyService.markProcessed(idempotencyKey, okResponse);
            return okResponse;
        }
        catch (error) {
            this.logger.error(`Webhook processing error: ${error.message}`);
            await this.idempotencyService.markFailed(idempotencyKey, error.message);
            throw error;
        }
    }
};
exports.WhatsappController = WhatsappController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('key'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "addKey", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('send'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.UseInterceptors)(webhook_signature_interceptor_1.WebhookSignatureInterceptor),
    (0, common_1.Post)('webhook'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "handleWebhook", null);
exports.WhatsappController = WhatsappController = __decorate([
    (0, common_1.Controller)('whatsapp'),
    __metadata("design:paramtypes", [whatsapp_service_1.WhatsappService,
        inbox_service_1.InboxService,
        inbox_gateway_1.InboxGateway,
        rate_limit_service_1.RateLimitService,
        webhook_service_1.WebhookService,
        idempotency_service_1.IdempotencyService])
], WhatsappController);
//# sourceMappingURL=whatsapp.controller.js.map