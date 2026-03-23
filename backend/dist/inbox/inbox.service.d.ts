import { PrismaService } from '../prisma/prisma.service';
export declare class InboxService {
    private prisma;
    constructor(prisma: PrismaService);
    saveIncomingMessage(orgId: number, from: string, message: string): Promise<{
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
    getMessages(orgId: number): Promise<({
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
    })[]>;
}
