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
exports.CampaignsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
const exceptions_1 = require("../common/exceptions");
let CampaignsService = class CampaignsService {
    constructor(prisma, whatsappService) {
        this.prisma = prisma;
        this.whatsappService = whatsappService;
    }
    async createCampaign(orgId, data) {
        const contacts = await this.prisma.contact.findMany({
            where: {
                organizationId: orgId,
                optOut: false,
                ...(data.contactIds?.length ? { id: { in: data.contactIds } } : {}),
            },
        });
        if (contacts.length === 0) {
            throw new exceptions_1.BadRequestException('No eligible contacts selected for this campaign');
        }
        const campaign = await this.prisma.campaign.create({
            data: {
                name: data.name,
                template: data.template,
                type: data.type,
                scheduledAt: data.scheduledAt,
                organizationId: orgId,
            },
        });
        await this.prisma.message.createMany({
            data: contacts.map((contact) => ({
                content: this.personalizeMessage(data.template, contact),
                status: 'pending',
                direction: 'outbound',
                contactId: contact.id,
                campaignId: campaign.id,
                organizationId: orgId,
            })),
        });
        return this.getCampaignById(campaign.id, orgId);
    }
    async sendCampaign(campaignId, orgId) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
            include: {
                messages: {
                    include: { contact: true },
                },
            },
        });
        if (!campaign || (orgId && campaign.organizationId !== orgId)) {
            throw new exceptions_1.NotFoundException('Campaign');
        }
        const pendingMessages = campaign.messages.filter((message) => ['pending', 'failed'].includes(message.status));
        for (const message of pendingMessages) {
            await this.whatsappService.queueExistingMessage(campaign.organizationId, message.id, message.contact.phone, message.content);
        }
        await this.prisma.campaign.update({
            where: { id: campaignId },
            data: { status: pendingMessages.length > 0 ? 'running' : campaign.status },
        });
        return this.getCampaignById(campaignId, campaign.organizationId);
    }
    personalizeMessage(template, contact) {
        return template.replace(/{{name}}/g, contact.name || '');
    }
    async getCampaigns(orgId) {
        const campaigns = await this.prisma.campaign.findMany({
            where: { organizationId: orgId },
            include: {
                messages: {
                    select: { status: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return campaigns.map((campaign) => {
            const sentCount = campaign.messages.filter((message) => message.status === 'sent').length;
            const failedCount = campaign.messages.filter((message) => message.status === 'failed').length;
            const totalCount = campaign.messages.length;
            const remainingCount = Math.max(totalCount - sentCount - failedCount, 0);
            const progressPercent = totalCount === 0 ? 0 : Math.round(((sentCount + failedCount) / totalCount) * 100);
            const status = progressPercent === 100
                ? 'completed'
                : sentCount + failedCount > 0
                    ? 'running'
                    : campaign.status === 'draft'
                        ? 'draft'
                        : 'pending';
            return {
                ...campaign,
                status,
                sentCount,
                failedCount,
                remainingCount,
                totalCount,
                progressPercent,
            };
        });
    }
    async getCampaignById(campaignId, orgId) {
        const campaigns = await this.getCampaigns(orgId);
        const campaign = campaigns.find((item) => item.id === campaignId);
        if (!campaign) {
            throw new exceptions_1.NotFoundException('Campaign');
        }
        return campaign;
    }
};
exports.CampaignsService = CampaignsService;
exports.CampaignsService = CampaignsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        whatsapp_service_1.WhatsappService])
], CampaignsService);
//# sourceMappingURL=campaigns.service.js.map