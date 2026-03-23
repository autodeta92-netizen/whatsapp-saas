import { ContactsService } from './contacts.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
export declare class ContactsController {
    private contactsService;
    private rateLimitService;
    constructor(contactsService: ContactsService, rateLimitService: RateLimitService);
    uploadContacts(req: any, file: Express.Multer.File): Promise<import("../common/response").ApiResponse<unknown>>;
    getContacts(req: any): Promise<import("../common/response").ApiResponse<{
        id: number;
        email: string | null;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string | null;
        phone: string;
        tags: string[];
        optOut: boolean;
    }[]>>;
}
