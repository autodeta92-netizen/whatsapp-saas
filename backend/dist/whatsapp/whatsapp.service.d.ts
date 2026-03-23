import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
type SendMessageOptions = {
    campaignId?: number;
};
export declare class WhatsappService {
    private prisma;
    private queueService;
    constructor(prisma: PrismaService, queueService: QueueService);
    addKey(orgId: number, appName: string, apiKey: string, appId: string): Promise<{
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        appName: string;
        apiKey: string;
        appId: string;
        encryptedKey: string;
    }>;
    sendMessage(orgId: number, to: string, message: string, options?: SendMessageOptions): Promise<{
        contact: {
            id: number;
            email: string | null;
            organizationId: number;
            createdAt: Date;
            updatedAt: Date;
            name: string | null;
            phone: string;
            tags: string[];
            optOut: boolean;
        };
    } & {
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        content: string;
        direction: string;
        contactId: number;
        campaignId: number | null;
    }>;
    queueExistingMessage(orgId: number, messageId: number, to: string, message: string): Promise<{
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        content: string;
        direction: string;
        contactId: number;
        campaignId: number | null;
    }>;
    resolveOrganizationIdFromWebhook(payload: any): Promise<number>;
    private getActiveKey;
    private normalizePhone;
    private assertPlanLimit;
}
export {};
