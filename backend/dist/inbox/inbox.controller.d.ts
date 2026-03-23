import { InboxService } from './inbox.service';
export declare class InboxController {
    private inboxService;
    constructor(inboxService: InboxService);
    getMessages(req: any): Promise<import("../common/response").ApiResponse<({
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
    })[]>>;
}
