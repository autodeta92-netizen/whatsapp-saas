export declare class RazorpayWebhookService {
    private readonly logger;
    private readonly RAZORPAY_KEY_SECRET;
    verifyRazorpaySignature(body: string | Buffer, signature: string): boolean;
    private timingSafeEqual;
    validateWebhookEvent(payload: any): void;
}
