import { Controller, Get, Post, Body, Request, UseGuards, UseInterceptors } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BillingService } from './billing.service';
import { validateSchema } from '../common/dtos/validation.schema';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
import { RazorpayWebhookSignatureInterceptor } from './razorpay-webhook-signature.interceptor';
import { RazorpayWebhookService } from './razorpay-webhook.service';
import { z } from 'zod';
import { InternalServerException } from '../common/exceptions';
import { IdempotencyService } from '../whatsapp/idempotency.service';

const CreateSubscriptionDtoSchema = z.object({
  planId: z.string().min(1, 'Plan ID is required'),
});

@Controller('billing')
export class BillingController {
  constructor(
    private billingService: BillingService,
    private rateLimitService: RateLimitService,
    private razorpayWebhookService: RazorpayWebhookService,
    private idempotencyService: IdempotencyService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('subscribe')
  async createSubscription(@Request() req, @Body() body: any) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/billing/subscribe');
    const validatedData = validateSchema(CreateSubscriptionDtoSchema, body);
    const result = await this.billingService.createSubscription(req.user.orgId, validatedData.planId);
    return createSuccessResponse(result, 'Subscription created', 'SUBSCRIPTION_CREATED');
  }

  @UseGuards(JwtAuthGuard)
  @Get('status')
  async getBillingStatus(@Request() req) {
    const result = await this.billingService.getBillingStatus(req.user.orgId);
    return createSuccessResponse(result, 'Billing status retrieved', 'BILLING_STATUS_FETCHED');
  }

  @UseInterceptors(RazorpayWebhookSignatureInterceptor)
  @Post('webhook')
  async handleWebhook(@Request() req, @Body() payload: any) {
    const idempotencyKey = this.idempotencyService.generateKey(payload, 'razorpay');
    const { processed, response } = await this.idempotencyService.isProcessed(idempotencyKey);
    if (processed && response) {
      return response;
    }

    // Validate webhook event structure
    this.razorpayWebhookService.validateWebhookEvent(payload);

    try {
      const result = await this.billingService.handleWebhook(payload);
      const successResponse = createSuccessResponse(
        { processed: true, ...result },
        'Webhook processed',
        'WEBHOOK_OK',
      );
      await this.idempotencyService.markProcessed(idempotencyKey, successResponse);
      return successResponse;
    } catch (error) {
      await this.idempotencyService.markFailed(idempotencyKey, error.message);
      throw new InternalServerException(`Webhook processing failed: ${error.message}`);
    }
  }
}