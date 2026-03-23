import { AnalyticsService } from './analytics.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
export declare class AnalyticsController {
    private analyticsService;
    private rateLimitService;
    constructor(analyticsService: AnalyticsService, rateLimitService: RateLimitService);
    getCampaignStats(req: any): Promise<import("../common/response").ApiResponse<{
        id: number;
        name: string;
        sent: number;
        delivered: number;
        failed: number;
    }[]>>;
    getMessageStats(req: any): Promise<import("../common/response").ApiResponse<{
        total: number;
        sent: number;
        delivered: number;
        failed: number;
    }>>;
}
