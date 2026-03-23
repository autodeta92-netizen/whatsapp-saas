import { PrismaService } from '../prisma/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
export declare class CampaignsService {
    private prisma;
    private whatsappService;
    constructor(prisma: PrismaService, whatsappService: WhatsappService);
    createCampaign(orgId: number, data: any): Promise<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }>;
    sendCampaign(campaignId: number, orgId?: number): Promise<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }>;
    private personalizeMessage;
    getCampaigns(orgId: number): Promise<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }[]>;
    getCampaignById(campaignId: number, orgId: number): Promise<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }>;
}
