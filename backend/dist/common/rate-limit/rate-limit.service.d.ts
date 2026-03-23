export declare class RateLimitService {
    private globalStore;
    private perUserStore;
    private readonly GLOBAL_LIMIT;
    private readonly GLOBAL_WINDOW;
    private readonly USER_LIMIT;
    private readonly USER_WINDOW;
    private readonly SMS_LIMIT;
    private readonly SMS_WINDOW;
    checkGlobalLimit(identifier: string): void;
    checkUserLimit(userId: number, endpoint: string): void;
    checkSmsLimit(userId: number, smsCount?: number): void;
    getLimits(userId: number): {
        smsToday: number;
        smsLimit: number;
    };
}
