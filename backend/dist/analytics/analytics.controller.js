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
exports.AnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const analytics_service_1 = require("./analytics.service");
const response_1 = require("../common/response");
const rate_limit_service_1 = require("../common/rate-limit/rate-limit.service");
let AnalyticsController = class AnalyticsController {
    constructor(analyticsService, rateLimitService) {
        this.analyticsService = analyticsService;
        this.rateLimitService = rateLimitService;
    }
    async getCampaignStats(req) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/analytics/campaigns');
        const stats = await this.analyticsService.getCampaignStats(req.user.orgId);
        return (0, response_1.createSuccessResponse)(stats, 'Campaign stats retrieved', 'STATS_FETCHED');
    }
    async getMessageStats(req) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/analytics/messages');
        const stats = await this.analyticsService.getMessageStats(req.user.orgId);
        return (0, response_1.createSuccessResponse)(stats, 'Message stats retrieved', 'STATS_FETCHED');
    }
};
exports.AnalyticsController = AnalyticsController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('campaigns'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getCampaignStats", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('messages'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getMessageStats", null);
exports.AnalyticsController = AnalyticsController = __decorate([
    (0, common_1.Controller)('analytics'),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService,
        rate_limit_service_1.RateLimitService])
], AnalyticsController);
//# sourceMappingURL=analytics.controller.js.map