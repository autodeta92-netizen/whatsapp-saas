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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdempotencyService = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = __importDefault(require("ioredis"));
const exceptions_1 = require("../common/exceptions");
let IdempotencyService = class IdempotencyService {
    constructor() {
        this.logger = new common_1.Logger('IdempotencyService');
        this.DEFAULT_TTL = 24 * 60 * 60 * 1000;
        this.keyPrefix = 'idempotency';
        this.redis = new ioredis_1.default({
            host: process.env.REDIS_HOST || 'localhost',
            port: Number(process.env.REDIS_PORT || 6379),
            password: process.env.REDIS_PASSWORD || undefined,
            ...(process.env.REDIS_TLS === 'true'
                ? {
                    tls: {
                        rejectUnauthorized: process.env.REDIS_TLS_REJECT_UNAUTHORIZED !== 'false',
                    },
                }
                : {}),
            maxRetriesPerRequest: 3,
            lazyConnect: true,
        });
        this.redis.connect().catch((error) => {
            this.logger.error(`Redis connection failed for idempotency: ${error.message}`);
        });
    }
    async isProcessed(idempotencyKey) {
        const key = this.buildKey(idempotencyKey);
        const cached = await this.redis.get(key);
        if (!cached) {
            return { processed: false };
        }
        const parsed = JSON.parse(cached);
        return {
            processed: parsed.processed,
            response: parsed.response,
        };
    }
    async markProcessed(idempotencyKey, response) {
        const key = this.buildKey(idempotencyKey);
        await this.redis.set(key, JSON.stringify({
            response,
            processed: true,
        }), 'PX', this.DEFAULT_TTL);
        this.logger.debug(`Marked webhook ${idempotencyKey} as processed`);
    }
    async markFailed(idempotencyKey, error) {
        const key = this.buildKey(idempotencyKey);
        await this.redis.set(key, JSON.stringify({
            processed: false,
        }), 'PX', 5 * 60 * 1000);
        this.logger.debug(`Marked webhook ${idempotencyKey} as failed: ${error}`);
    }
    generateKey(payload, source) {
        if (source === 'gupshup') {
            const id = payload?.id || payload?.payload?.id;
            if (!id) {
                throw new exceptions_1.BadRequestException('Missing webhook id for idempotency');
            }
            return `gupshup_${id}`;
        }
        else if (source === 'razorpay') {
            const id = payload?.payload?.payment?.id ||
                payload?.payload?.subscription?.entity?.id ||
                payload?.id;
            if (!id) {
                throw new exceptions_1.BadRequestException('Missing webhook id for idempotency');
            }
            return `razorpay_${payload?.event || 'event'}_${id}`;
        }
        throw new Error(`Unknown webhook source: ${source}`);
    }
    buildKey(idempotencyKey) {
        return `${this.keyPrefix}:${idempotencyKey}`;
    }
};
exports.IdempotencyService = IdempotencyService;
exports.IdempotencyService = IdempotencyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], IdempotencyService);
//# sourceMappingURL=idempotency.service.js.map