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
exports.WebhookSignatureInterceptor = void 0;
const common_1 = require("@nestjs/common");
const webhook_service_1 = require("./webhook.service");
const exceptions_1 = require("../common/exceptions");
let WebhookSignatureInterceptor = class WebhookSignatureInterceptor {
    constructor(webhookService) {
        this.webhookService = webhookService;
        this.logger = new common_1.Logger('WebhookSignatureInterceptor');
    }
    async intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const signature = request.headers['x-gupshup-signature'];
        if (!signature) {
            this.logger.error('Missing webhook signature header');
            throw new exceptions_1.UnauthorizedException('Missing webhook signature');
        }
        const bodyString = request.rawBody || JSON.stringify(request.body);
        this.logger.debug(`Verifying webhook signature from ${request.ip}`);
        this.webhookService.verifyGupshupSignature(bodyString, signature);
        this.logger.debug('Webhook signature verified successfully');
        request['webhookVerified'] = true;
        request['webhookTimestamp'] = new Date();
        return next.handle();
    }
};
exports.WebhookSignatureInterceptor = WebhookSignatureInterceptor;
exports.WebhookSignatureInterceptor = WebhookSignatureInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [webhook_service_1.WebhookService])
], WebhookSignatureInterceptor);
//# sourceMappingURL=webhook-signature.interceptor.js.map