export declare class WebhookService {
    private readonly logger;
    private readonly GUPSHUP_API_KEY;
    verifyGupshupSignature(body: string | Buffer, signature: string): boolean;
    private timingSafeEqual;
    generateTestSignature(body: string | object): string;
    validateWebhookEvent(payload: any): void;
}
