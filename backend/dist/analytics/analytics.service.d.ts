import { PrismaService } from '../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getCampaignStats(orgId: number): Promise<{
        id: number;
        name: string;
        sent: number;
        delivered: number;
        failed: number;
    }[]>;
    getMessageStats(orgId: number): Promise<{
        total: number;
        sent: number;
        delivered: number;
        failed: number;
    }>;
}
