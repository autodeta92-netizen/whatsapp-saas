import { BillingService } from './billing.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
import { RazorpayWebhookService } from './razorpay-webhook.service';
import { IdempotencyService } from '../whatsapp/idempotency.service';
export declare class BillingController {
    private billingService;
    private rateLimitService;
    private razorpayWebhookService;
    private idempotencyService;
    constructor(billingService: BillingService, rateLimitService: RateLimitService, razorpayWebhookService: RazorpayWebhookService, idempotencyService: IdempotencyService);
    createSubscription(req: any, body: any): Promise<import("../common/response").ApiResponse<{
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        plan: string;
        status: string;
        subscriptionId: string;
        amount: number;
    }>>;
    getBillingStatus(req: any): Promise<import("../common/response").ApiResponse<{
        plan: string;
        subscription: {
            id: number;
            organizationId: number;
            createdAt: Date;
            updatedAt: Date;
            plan: string;
            status: string;
            subscriptionId: string;
            amount: number;
        };
    }>>;
    handleWebhook(req: any, payload: any): Promise<any>;
}
