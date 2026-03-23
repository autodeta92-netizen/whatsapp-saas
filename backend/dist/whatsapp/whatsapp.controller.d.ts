import { WhatsappService } from './whatsapp.service';
import { InboxGateway } from '../inbox/inbox.gateway';
import { InboxService } from '../inbox/inbox.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
import { WebhookService } from './webhook.service';
import { IdempotencyService } from './idempotency.service';
export declare class WhatsappController {
    private whatsappService;
    private inboxService;
    private inboxGateway;
    private rateLimitService;
    private webhookService;
    private idempotencyService;
    private readonly logger;
    constructor(whatsappService: WhatsappService, inboxService: InboxService, inboxGateway: InboxGateway, rateLimitService: RateLimitService, webhookService: WebhookService, idempotencyService: IdempotencyService);
    addKey(req: any, body: any): Promise<import("../common/response").ApiResponse<{
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        appName: string;
        apiKey: string;
        appId: string;
        encryptedKey: string;
    }>>;
    sendMessage(req: any, body: any): Promise<import("../common/response").ApiResponse<{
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
    }>>;
    handleWebhook(req: any, payload: any): Promise<any>;
}
