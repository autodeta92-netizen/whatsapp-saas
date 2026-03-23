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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RazorpayWebhookSignatureInterceptor = void 0;
const common_1 = require("@nestjs/common");
const razorpay_webhook_service_1 = require("./razorpay-webhook.service");
const exceptions_1 = require("../common/exceptions");
let RazorpayWebhookSignatureInterceptor = class RazorpayWebhookSignatureInterceptor {
    constructor(razorpayWebhookService) {
        this.razorpayWebhookService = razorpayWebhookService;
        this.logger = new common_1.Logger('RazorpayWebhookSignatureInterceptor');
    }
    async intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const signature = request.headers['x-razorpay-signature'];
        if (!signature) {
            this.logger.error('Missing Razorpay webhook signature header');
            throw new exceptions_1.UnauthorizedException('Missing webhook signature');
        }
        const bodyString = request.rawBody || JSON.stringify(request.body);
        this.logger.debug(`Verifying Razorpay webhook signature from ${request.ip}`);
        this.razorpayWebhookService.verifyRazorpaySignature(bodyString, signature);
        this.logger.debug('Razorpay webhook signature verified successfully');
        request['webhookVerified'] = true;
        request['webhookTimestamp'] = new Date();
        return next.handle();
    }
};
exports.RazorpayWebhookSignatureInterceptor = RazorpayWebhookSignatureInterceptor;
exports.RazorpayWebhookSignatureInterceptor = RazorpayWebhookSignatureInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [razorpay_webhook_service_1.RazorpayWebhookService])
], RazorpayWebhookSignatureInterceptor);
//# sourceMappingURL=razorpay-webhook-signature.interceptor.js.map