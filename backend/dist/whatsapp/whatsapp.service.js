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
exports.WhatsappService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const queue_service_1 = require("../queue/queue.service");
const encryption_1 = require("../common/encryption");
const exceptions_1 = require("../common/exceptions");
let WhatsappService = class WhatsappService {
    constructor(prisma, queueService) {
        this.prisma = prisma;
        this.queueService = queueService;
    }
    async addKey(orgId, appName, apiKey, appId) {
        const encryptedKey = (0, encryption_1.encrypt)(apiKey);
        return this.prisma.whatsappKey.create({
            data: {
                appName,
                apiKey: apiKey.slice(-4),
                appId,
                encryptedKey,
                organizationId: orgId,
            },
        });
    }
    async sendMessage(orgId, to, message, options = {}) {
        await this.assertPlanLimit(orgId);
        const key = await this.getActiveKey(orgId);
        const normalizedPhone = this.normalizePhone(to);
        if (!normalizedPhone) {
            throw new exceptions_1.BadRequestException('Invalid phone number format');
        }
        const contact = await this.prisma.contact.upsert({
            where: {
                phone_organizationId: {
                    phone: normalizedPhone,
                    organizationId: orgId,
                },
            },
            update: {},
            create: {
                phone: normalizedPhone,
                organizationId: orgId,
            },
        });
        const outboundMessage = await this.prisma.message.create({
            data: {
                content: message,
                status: 'pending',
                direction: 'outbound',
                contactId: contact.id,
                campaignId: options.campaignId,
                organizationId: orgId,
            },
            include: { contact: true },
        });
        await this.queueService.addMessageJob({
            orgId,
            to: normalizedPhone,
            message,
            apiKey: (0, encryption_1.decrypt)(key.encryptedKey),
            appId: key.appId,
            messageId: outboundMessage.id,
        });
        return outboundMessage;
    }
    async queueExistingMessage(orgId, messageId, to, message) {
        const key = await this.getActiveKey(orgId);
        const normalizedPhone = this.normalizePhone(to);
        if (!normalizedPhone) {
            throw new exceptions_1.BadRequestException('Invalid phone number format');
        }
        await this.queueService.addMessageJob({
            orgId,
            to: normalizedPhone,
            message,
            apiKey: (0, encryption_1.decrypt)(key.encryptedKey),
            appId: key.appId,
            messageId,
        });
        return this.prisma.message.update({
            where: { id: messageId },
            data: { status: 'pending' },
        });
    }
    async resolveOrganizationIdFromWebhook(payload) {
        const candidateAppIds = [
            payload?.app,
            payload?.appId,
            payload?.source,
            payload?.payload?.app,
            payload?.payload?.appId,
            payload?.payload?.source,
            payload?.payload?.sender?.app,
        ].filter((value) => typeof value === 'string' && value.trim().length > 0);
        for (const appId of candidateAppIds) {
            const key = await this.prisma.whatsappKey.findFirst({
                where: { appId },
                select: { organizationId: true },
            });
            if (key) {
                return key.organizationId;
            }
        }
        const organizations = await this.prisma.whatsappKey.findMany({
            distinct: ['organizationId'],
            select: { organizationId: true },
            take: 2,
        });
        if (organizations.length === 1) {
            return organizations[0].organizationId;
        }
        throw new exceptions_1.BadRequestException('Unable to resolve organization for webhook payload');
    }
    async getActiveKey(orgId) {
        const key = await this.prisma.whatsappKey.findFirst({
            where: { organizationId: orgId },
            orderBy: { createdAt: 'desc' },
        });
        if (!key) {
            throw new exceptions_1.NotFoundException('WhatsApp key');
        }
        return key;
    }
    normalizePhone(value) {
        const digits = value.replace(/[^\d+]/g, '');
        const normalized = digits.startsWith('+') ? `+${digits.slice(1).replace(/\D/g, '')}` : digits.replace(/\D/g, '');
        return normalized.length >= 10 ? normalized : null;
    }
    async assertPlanLimit(orgId) {
        const organization = await this.prisma.organization.findUnique({
            where: { id: orgId },
            select: { plan: true },
        });
        const plan = organization?.plan || 'starter';
        const planLimit = {
            starter: 1000,
            growth: 10000,
            enterprise: Number.POSITIVE_INFINITY,
            pro: 10000,
        }[plan] ?? 1000;
        if (!Number.isFinite(planLimit)) {
            return;
        }
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const sentThisMonth = await this.prisma.message.count({
            where: {
                organizationId: orgId,
                direction: 'outbound',
                createdAt: { gte: startOfMonth },
            },
        });
        if (sentThisMonth >= planLimit) {
            throw new exceptions_1.ForbiddenException('Plan message limit reached. Please upgrade your subscription.');
        }
    }
};
exports.WhatsappService = WhatsappService;
exports.WhatsappService = WhatsappService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        queue_service_1.QueueService])
], WhatsappService);
//# sourceMappingURL=whatsapp.service.js.map