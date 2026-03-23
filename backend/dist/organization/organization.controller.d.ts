import { OrganizationService } from './organization.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
export declare class OrganizationController {
    private organizationService;
    private rateLimitService;
    constructor(organizationService: OrganizationService, rateLimitService: RateLimitService);
    getOrganization(req: any): Promise<import("../common/response").ApiResponse<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        plan: string;
    }>>;
}
