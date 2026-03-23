"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitService = void 0;
const common_1 = require("@nestjs/common");
const exceptions_1 = require("../exceptions");
let RateLimitService = class RateLimitService {
    constructor() {
        this.globalStore = {};
        this.perUserStore = new Map();
        this.GLOBAL_LIMIT = 10000;
        this.GLOBAL_WINDOW = 60 * 1000;
        this.USER_LIMIT = 100;
        this.USER_WINDOW = 60 * 1000;
        this.SMS_LIMIT = 1000;
        this.SMS_WINDOW = 24 * 60 * 60 * 1000;
    }
    checkGlobalLimit(identifier) {
        const now = Date.now();
        const key = `global:${identifier}`;
        if (!this.globalStore[key]) {
            this.globalStore[key] = { count: 0, resetAt: now + this.GLOBAL_WINDOW };
        }
        const entry = this.globalStore[key];
        if (now > entry.resetAt) {
            entry.count = 0;
            entry.resetAt = now + this.GLOBAL_WINDOW;
        }
        if (entry.count >= this.GLOBAL_LIMIT) {
            throw new exceptions_1.RateLimitException(`Global rate limit exceeded`);
        }
        entry.count++;
    }
    checkUserLimit(userId, endpoint) {
        const now = Date.now();
        const key = `${endpoint}`;
        if (!this.perUserStore.has(userId)) {
            this.perUserStore.set(userId, {});
        }
        const userStore = this.perUserStore.get(userId);
        if (!userStore[key]) {
            userStore[key] = { count: 0, resetAt: now + this.USER_WINDOW };
        }
        const entry = userStore[key];
        if (now > entry.resetAt) {
            entry.count = 0;
            entry.resetAt = now + this.USER_WINDOW;
        }
        if (entry.count >= this.USER_LIMIT) {
            throw new exceptions_1.RateLimitException(`Rate limit for ${endpoint} exceeded`);
        }
        entry.count++;
    }
    checkSmsLimit(userId, smsCount = 1) {
        const now = Date.now();
        const key = `sms:${userId}`;
        if (!this.globalStore[key]) {
            this.globalStore[key] = { count: 0, resetAt: now + this.SMS_WINDOW };
        }
        const entry = this.globalStore[key];
        if (now > entry.resetAt) {
            entry.count = 0;
            entry.resetAt = now + this.SMS_WINDOW;
        }
        if (entry.count + smsCount > this.SMS_LIMIT) {
            throw new exceptions_1.RateLimitException(`SMS limit exceeded. Daily limit: ${this.SMS_LIMIT}, sent: ${entry.count}, requested: ${smsCount}`);
        }
        entry.count += smsCount;
    }
    getLimits(userId) {
        const key = `sms:${userId}`;
        const entry = this.globalStore[key];
        return {
            smsToday: entry?.count || 0,
            smsLimit: this.SMS_LIMIT,
        };
    }
};
exports.RateLimitService = RateLimitService;
exports.RateLimitService = RateLimitService = __decorate([
    (0, common_1.Injectable)()
], RateLimitService);
//# sourceMappingURL=rate-limit.service.js.map