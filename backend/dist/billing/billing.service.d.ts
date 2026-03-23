import { PrismaService } from '../prisma/prisma.service';
import { OrganizationService } from '../organization/organization.service';
export declare class BillingService {
    private prisma;
    private organizationService;
    private razorpay;
    constructor(prisma: PrismaService, organizationService: OrganizationService);
    createSubscription(orgId: number, planId: string): Promise<{
        id: number;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
        plan: string;
        status: string;
        subscriptionId: string;
        amount: number;
    }>;
    handleWebhook(payload: any): Promise<{
        status: string;
    }>;
    getBillingStatus(orgId: number): Promise<{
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
    }>;
    private mapPlan;
    private resolvePlanAmount;
    private getRazorpayClient;
}
