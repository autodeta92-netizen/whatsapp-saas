"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const organization_service_1 = require("../organization/organization.service");
const exceptions_1 = require("../common/exceptions");
const Razorpay = require('razorpay');
let BillingService = class BillingService {
    constructor(prisma, organizationService) {
        this.prisma = prisma;
        this.organizationService = organizationService;
        this.razorpay = null;
    }
    async createSubscription(orgId, planId) {
        const razorpay = this.getRazorpayClient();
        if (!razorpay) {
            return this.prisma.billing.create({
                data: {
                    subscriptionId: `local_${orgId}_${planId}_${Date.now()}`,
                    plan: planId,
                    amount: this.resolvePlanAmount(planId),
                    status: 'created',
                    organizationId: orgId,
                },
            });
        }
        const subscription = await razorpay.subscriptions.create({
            plan_id: planId,
            total_count: 12,
            quantity: 1,
            customer_notify: 1,
        });
        return this.prisma.billing.create({
            data: {
                subscriptionId: subscription.id,
                plan: planId,
                amount: subscription.plan.amount / 100,
                status: subscription.status,
                organizationId: orgId,
            },
        });
    }
    async handleWebhook(payload) {
        const event = payload.event;
        const subscription = payload?.payload?.subscription?.entity;
        if (!subscription?.id) {
            throw new exceptions_1.BadRequestException('Invalid subscription payload');
        }
        const billing = await this.prisma.billing.findFirst({
            where: { subscriptionId: subscription.id },
        });
        if (!billing) {
            throw new exceptions_1.NotFoundException('Billing subscription');
        }
        const nextStatus = subscription.status || event;
        await this.prisma.billing.update({
            where: { id: billing.id },
            data: { status: nextStatus },
        });
        if (event === 'subscription.activated' || event === 'subscription.charged') {
            await this.organizationService.updatePlan(billing.organizationId, this.mapPlan(billing.plan));
        }
        if (event === 'subscription.cancelled' || event === 'subscription.halted') {
            await this.organizationService.updatePlan(billing.organizationId, 'starter');
        }
        return { status: 'ok' };
    }
    async getBillingStatus(orgId) {
        const organization = await this.organizationService.findById(orgId);
        const latestBilling = await this.prisma.billing.findFirst({
            where: { organizationId: orgId },
            orderBy: { createdAt: 'desc' },
        });
        return {
            plan: organization?.plan || 'starter',
            subscription: latestBilling,
        };
    }
    mapPlan(planId) {
        if (planId.includes('enterprise')) {
            return 'enterprise';
        }
        if (planId.includes('growth') || planId.includes('pro')) {
            return 'growth';
        }
        return 'starter';
    }
    resolvePlanAmount(planId) {
        if (planId.includes('enterprise')) {
            return 0;
        }
        if (planId.includes('growth') || planId.includes('pro')) {
            return 2999;
        }
        return 999;
    }
    getRazorpayClient() {
        if (this.razorpay) {
            return this.razorpay;
        }
        const keyId = process.env.RAZORPAY_KEY_ID?.trim();
        const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
        if (!keyId || !keySecret) {
            return null;
        }
        this.razorpay = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        });
        return this.razorpay;
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        organization_service_1.OrganizationService])
], BillingService);
//# sourceMappingURL=billing.service.js.map