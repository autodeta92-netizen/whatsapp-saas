"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const campaigns_service_1 = require("./campaigns.service");
const exceptions_1 = require("../common/exceptions");
describe('CampaignsService send flow', () => {
    const prisma = {
        campaign: {
            findUnique: jest.fn(),
            update: jest.fn(),
            findMany: jest.fn(),
        },
        message: {
            createMany: jest.fn(),
            delete: jest.fn(),
        },
        contact: {
            findMany: jest.fn(),
        },
    };
    const whatsappService = {
        queueExistingMessage: jest.fn(),
    };
    const service = new campaigns_service_1.CampaignsService(prisma, whatsappService);
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('queues existing pending messages without deleting history', async () => {
        prisma.campaign.findUnique.mockResolvedValue({
            id: 1,
            organizationId: 10,
            status: 'draft',
            messages: [
                { id: 11, status: 'pending', content: 'Hello', contact: { phone: '+919999999999' } },
                { id: 12, status: 'failed', content: 'Retry', contact: { phone: '+918888888888' } },
            ],
        });
        prisma.campaign.update.mockResolvedValue({});
        prisma.campaign.findMany.mockResolvedValue([
            {
                id: 1,
                organizationId: 10,
                status: 'running',
                name: 'My Campaign',
                type: 'instant',
                template: 'Hello',
                createdAt: new Date(),
                messages: [],
            },
        ]);
        await service.sendCampaign(1, 10);
        expect(whatsappService.queueExistingMessage).toHaveBeenCalledTimes(2);
        expect(prisma.message.delete).not.toHaveBeenCalled();
    });
    it('throws not found for cross-tenant send attempt', async () => {
        prisma.campaign.findUnique.mockResolvedValue({
            id: 1,
            organizationId: 99,
            status: 'draft',
            messages: [],
        });
        await expect(service.sendCampaign(1, 10)).rejects.toBeInstanceOf(exceptions_1.NotFoundException);
    });
});
//# sourceMappingURL=campaigns.service.spec.js.map