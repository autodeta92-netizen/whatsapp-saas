import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrganizationService } from '../organization/organization.service';
import { BadRequestException, NotFoundException } from '../common/exceptions';
const Razorpay = require('razorpay');

type RazorpayClient = {
  subscriptions: {
    create(payload: {
      plan_id: string;
      total_count: number;
      quantity: number;
      customer_notify: number;
    }): Promise<any>;
  };
};

@Injectable()
export class BillingService {
  private razorpay: RazorpayClient | null = null;

  constructor(
    private prisma: PrismaService,
    private organizationService: OrganizationService,
  ) {}

  async createSubscription(orgId: number, planId: string) {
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
      total_count: 12, // 12 months
      quantity: 1,
      customer_notify: 1,
    });

    return this.prisma.billing.create({
      data: {
        subscriptionId: subscription.id,
        plan: planId,
        amount: (subscription as any).plan.amount / 100,
        status: subscription.status,
        organizationId: orgId,
      },
    });
  }

  async handleWebhook(payload: any) {
    const event = payload.event;
    const subscription = payload?.payload?.subscription?.entity;

    if (!subscription?.id) {
      throw new BadRequestException('Invalid subscription payload');
    }

    const billing = await this.prisma.billing.findFirst({
      where: { subscriptionId: subscription.id },
    });

    if (!billing) {
      throw new NotFoundException('Billing subscription');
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

  async getBillingStatus(orgId: number) {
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

  private mapPlan(planId: string) {
    if (planId.includes('enterprise')) {
      return 'enterprise';
    }
    if (planId.includes('growth') || planId.includes('pro')) {
      return 'growth';
    }

    return 'starter';
  }

  private resolvePlanAmount(planId: string) {
    if (planId.includes('enterprise')) {
      return 0;
    }
    if (planId.includes('growth') || planId.includes('pro')) {
      return 2999;
    }

    return 999;
  }

  private getRazorpayClient(): RazorpayClient | null {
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
    }) as RazorpayClient;

    return this.razorpay;
  }
}