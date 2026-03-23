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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getCampaignStats(orgId) {
        const campaigns = await this.prisma.campaign.findMany({
            where: { organizationId: orgId },
            include: { messages: true },
        });
        return campaigns.map((campaign) => ({
            id: campaign.id,
            name: campaign.name,
            sent: campaign.messages.filter((m) => m.status === 'sent').length,
            delivered: campaign.messages.filter((m) => m.status === 'delivered').length,
            failed: campaign.messages.filter((m) => m.status === 'failed').length,
        }));
    }
    async getMessageStats(orgId) {
        const messages = await this.prisma.message.findMany({
            where: { organizationId: orgId },
        });
        return {
            total: messages.length,
            sent: messages.filter((m) => m.status === 'sent').length,
            delivered: messages.filter((m) => m.status === 'delivered').length,
            failed: messages.filter((m) => m.status === 'failed').length,
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map