import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
export declare class ContactsService {
    private prisma;
    private queueService;
    constructor(prisma: PrismaService, queueService: QueueService);
    uploadContacts(orgId: number, file: Express.Multer.File): Promise<unknown>;
    getContacts(orgId: number): Promise<{
        id: number;
        email: string | null;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string | null;
        phone: string;
        tags: string[];
        optOut: boolean;
    }[]>;
    private normalizePhone;
}
