import { CampaignsService } from './campaigns.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
export declare class CampaignsController {
    private campaignsService;
    private rateLimitService;
    constructor(campaignsService: CampaignsService, rateLimitService: RateLimitService);
    createCampaign(req: any, body: any): Promise<import("../common/response").ApiResponse<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }>>;
    sendCampaign(req: any, id: string): Promise<import("../common/response").ApiResponse<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }>>;
    getCampaigns(req: any): Promise<import("../common/response").ApiResponse<{
        status: string;
        sentCount: number;
        failedCount: number;
        remainingCount: number;
        totalCount: number;
        progressPercent: number;
        messages: {
            status: string;
        }[];
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: string;
        template: string;
        scheduledAt: Date | null;
    }[]>>;
}
