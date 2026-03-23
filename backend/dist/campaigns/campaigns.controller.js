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
exports.CampaignsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const campaigns_service_1 = require("./campaigns.service");
const validation_schema_1 = require("../common/dtos/validation.schema");
const response_1 = require("../common/response");
const rate_limit_service_1 = require("../common/rate-limit/rate-limit.service");
let CampaignsController = class CampaignsController {
    constructor(campaignsService, rateLimitService) {
        this.campaignsService = campaignsService;
        this.rateLimitService = rateLimitService;
    }
    async createCampaign(req, body) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/campaigns');
        const validatedData = (0, validation_schema_1.validateSchema)(validation_schema_1.CreateCampaignDtoSchema, body);
        const result = await this.campaignsService.createCampaign(req.user.orgId, validatedData);
        return (0, response_1.createSuccessResponse)(result, 'Campaign created', 'CAMPAIGN_CREATED');
    }
    async sendCampaign(req, id) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/campaigns/:id/send');
        const result = await this.campaignsService.sendCampaign(+id, req.user.orgId);
        return (0, response_1.createSuccessResponse)(result, 'Campaign queued for sending', 'CAMPAIGN_SENT');
    }
    async getCampaigns(req) {
        const campaigns = await this.campaignsService.getCampaigns(req.user.orgId);
        return (0, response_1.createSuccessResponse)(campaigns, 'Campaigns retrieved', 'CAMPAIGNS_FETCHED');
    }
};
exports.CampaignsController = CampaignsController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "createCampaign", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(':id/send'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "sendCampaign", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "getCampaigns", null);
exports.CampaignsController = CampaignsController = __decorate([
    (0, common_1.Controller)('campaigns'),
    __metadata("design:paramtypes", [campaigns_service_1.CampaignsService,
        rate_limit_service_1.RateLimitService])
], CampaignsController);
//# sourceMappingURL=campaigns.controller.js.map