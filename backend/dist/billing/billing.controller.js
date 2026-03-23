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
exports.BillingController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const billing_service_1 = require("./billing.service");
const validation_schema_1 = require("../common/dtos/validation.schema");
const response_1 = require("../common/response");
const rate_limit_service_1 = require("../common/rate-limit/rate-limit.service");
const razorpay_webhook_signature_interceptor_1 = require("./razorpay-webhook-signature.interceptor");
const razorpay_webhook_service_1 = require("./razorpay-webhook.service");
const zod_1 = require("zod");
const exceptions_1 = require("../common/exceptions");
const idempotency_service_1 = require("../whatsapp/idempotency.service");
const CreateSubscriptionDtoSchema = zod_1.z.object({
    planId: zod_1.z.string().min(1, 'Plan ID is required'),
});
let BillingController = class BillingController {
    constructor(billingService, rateLimitService, razorpayWebhookService, idempotencyService) {
        this.billingService = billingService;
        this.rateLimitService = rateLimitService;
        this.razorpayWebhookService = razorpayWebhookService;
        this.idempotencyService = idempotencyService;
    }
    async createSubscription(req, body) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/billing/subscribe');
        const validatedData = (0, validation_schema_1.validateSchema)(CreateSubscriptionDtoSchema, body);
        const result = await this.billingService.createSubscription(req.user.orgId, validatedData.planId);
        return (0, response_1.createSuccessResponse)(result, 'Subscription created', 'SUBSCRIPTION_CREATED');
    }
    async getBillingStatus(req) {
        const result = await this.billingService.getBillingStatus(req.user.orgId);
        return (0, response_1.createSuccessResponse)(result, 'Billing status retrieved', 'BILLING_STATUS_FETCHED');
    }
    async handleWebhook(req, payload) {
        const idempotencyKey = this.idempotencyService.generateKey(payload, 'razorpay');
        const { processed, response } = await this.idempotencyService.isProcessed(idempotencyKey);
        if (processed && response) {
            return response;
        }
        this.razorpayWebhookService.validateWebhookEvent(payload);
        try {
            const result = await this.billingService.handleWebhook(payload);
            const successResponse = (0, response_1.createSuccessResponse)({ processed: true, ...result }, 'Webhook processed', 'WEBHOOK_OK');
            await this.idempotencyService.markProcessed(idempotencyKey, successResponse);
            return successResponse;
        }
        catch (error) {
            await this.idempotencyService.markFailed(idempotencyKey, error.message);
            throw new exceptions_1.InternalServerException(`Webhook processing failed: ${error.message}`);
        }
    }
};
exports.BillingController = BillingController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('subscribe'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createSubscription", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getBillingStatus", null);
__decorate([
    (0, common_1.UseInterceptors)(razorpay_webhook_signature_interceptor_1.RazorpayWebhookSignatureInterceptor),
    (0, common_1.Post)('webhook'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "handleWebhook", null);
exports.BillingController = BillingController = __decorate([
    (0, common_1.Controller)('billing'),
    __metadata("design:paramtypes", [billing_service_1.BillingService,
        rate_limit_service_1.RateLimitService,
        razorpay_webhook_service_1.RazorpayWebhookService,
        idempotency_service_1.IdempotencyService])
], BillingController);
//# sourceMappingURL=billing.controller.js.map