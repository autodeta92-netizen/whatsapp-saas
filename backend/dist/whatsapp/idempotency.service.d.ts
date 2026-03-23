export declare class IdempotencyService {
    private readonly logger;
    private readonly DEFAULT_TTL;
    private readonly redis;
    private readonly keyPrefix;
    constructor();
    isProcessed(idempotencyKey: string): Promise<{
        processed: boolean;
        response?: any;
    }>;
    markProcessed(idempotencyKey: string, response?: any): Promise<void>;
    markFailed(idempotencyKey: string, error?: string): Promise<void>;
    generateKey(payload: any, source: 'gupshup' | 'razorpay'): string;
    private buildKey;
}
