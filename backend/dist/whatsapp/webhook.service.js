"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookService = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
const exceptions_1 = require("../common/exceptions");
const zod_1 = require("zod");
const gupshupWebhookSchema = zod_1.z.object({
    type: zod_1.z.string().min(1),
    id: zod_1.z.string().min(1).optional(),
    timestamp: zod_1.z.string().datetime(),
    payload: zod_1.z
        .object({
        id: zod_1.z.string().optional(),
        sender: zod_1.z
            .object({
            phone: zod_1.z.string().min(10).optional(),
        })
            .optional(),
        payload: zod_1.z
            .object({
            text: zod_1.z.string().optional(),
        })
            .optional(),
    })
        .optional(),
});
let WebhookService = class WebhookService {
    constructor() {
        this.logger = new common_1.Logger('WebhookService');
        this.GUPSHUP_API_KEY = process.env.GUPSHUP_API_KEY;
    }
    verifyGupshupSignature(body, signature) {
        if (!this.GUPSHUP_API_KEY) {
            this.logger.error('GUPSHUP_API_KEY not configured');
            throw new exceptions_1.UnauthorizedException('Webhook signature verification unavailable');
        }
        if (!signature) {
            this.logger.error('Missing X-Gupshup-Signature header');
            throw new exceptions_1.UnauthorizedException('Missing webhook signature');
        }
        try {
            const bodyString = typeof body === 'string' ? body : body.toString('utf-8');
            const expectedSignature = crypto
                .createHmac('sha256', this.GUPSHUP_API_KEY)
                .update(bodyString)
                .digest('hex');
            const isValid = this.timingSafeEqual(signature, expectedSignature);
            if (!isValid) {
                this.logger.error('Invalid webhook signature');
                throw new exceptions_1.UnauthorizedException('Invalid webhook signature');
            }
            return true;
        }
        catch (error) {
            if (error instanceof exceptions_1.UnauthorizedException) {
                throw error;
            }
            this.logger.error(`Webhook verification error: ${error.message}`);
            throw new exceptions_1.UnauthorizedException('Webhook verification failed');
        }
    }
    timingSafeEqual(a, b) {
        if (a.length !== b.length) {
            return false;
        }
        let result = 0;
        for (let i = 0; i < a.length; i++) {
            result |= a.charCodeAt(i) ^ b.charCodeAt(i);
        }
        return result === 0;
    }
    generateTestSignature(body) {
        if (!this.GUPSHUP_API_KEY) {
            throw new Error('GUPSHUP_API_KEY not set');
        }
        const bodyString = typeof body === 'string' ? body : JSON.stringify(body);
        return crypto
            .createHmac('sha256', this.GUPSHUP_API_KEY)
            .update(bodyString)
            .digest('hex');
    }
    validateWebhookEvent(payload) {
        const parsedPayload = gupshupWebhookSchema.safeParse(payload);
        if (!parsedPayload.success) {
            this.logger.error(`Invalid webhook schema: ${parsedPayload.error.message}`);
            throw new exceptions_1.BadRequestException('Invalid webhook payload');
        }
        const webhookTime = new Date(parsedPayload.data.timestamp).getTime();
        const currentTime = Date.now();
        const age = currentTime - webhookTime;
        const MAX_AGE = 10 * 60 * 1000;
        const MAX_FUTURE_SKEW = 2 * 60 * 1000;
        if (age > MAX_AGE || age < -MAX_FUTURE_SKEW) {
            this.logger.error(`Webhook timestamp rejected: age=${age}ms`);
            throw new exceptions_1.BadRequestException('Webhook timestamp is outside accepted window');
        }
    }
};
exports.WebhookService = WebhookService;
exports.WebhookService = WebhookService = __decorate([
    (0, common_1.Injectable)()
], WebhookService);
//# sourceMappingURL=webhook.service.js.map