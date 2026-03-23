import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { BadRequestException, UnauthorizedException } from '../common/exceptions';
import { z } from 'zod';

const razorpayWebhookSchema = z.object({
  event: z.string().min(1),
  created_at: z.number().int().positive(),
  payload: z.record(z.string(), z.any()).optional(),
});

@Injectable()
export class RazorpayWebhookService {
  private readonly logger = new Logger('RazorpayWebhookService');
  private readonly RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

  /**
   * Verify Razorpay webhook signature
   * Razorpay sends HMAC-SHA256 signature
   * Formula: HMAC-SHA256(webhook_body, key_secret)
   */
  verifyRazorpaySignature(
    body: string | Buffer,
    signature: string,
  ): boolean {
    if (!this.RAZORPAY_KEY_SECRET) {
      this.logger.error('RAZORPAY_KEY_SECRET not configured');
      throw new UnauthorizedException('Webhook signature verification unavailable');
    }

    if (!signature) {
      this.logger.error('Missing X-Razorpay-Signature header');
      throw new UnauthorizedException('Missing webhook signature');
    }

    try {
      // Convert body to string if it's a buffer
      const bodyString = typeof body === 'string' ? body : body.toString('utf-8');

      // Generate HMAC-SHA256 signature
      const expectedSignature = crypto
        .createHmac('sha256', this.RAZORPAY_KEY_SECRET)
        .update(bodyString)
        .digest('hex');

      // Use timing-safe comparison to prevent timing attacks
      const isValid = this.timingSafeEqual(signature, expectedSignature);

      if (!isValid) {
        this.logger.error('Invalid Razorpay webhook signature');
        throw new UnauthorizedException('Invalid webhook signature');
      }

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Razorpay webhook verification error: ${error.message}`);
      throw new UnauthorizedException('Webhook verification failed');
    }
  }

  /**
   * Timing-safe string comparison
   * Prevents timing attacks by checking all characters
   */
  private timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }

  /**
   * Validate webhook event structure
   */
  validateWebhookEvent(payload: any): void {
    const parsedPayload = razorpayWebhookSchema.safeParse(payload);
    if (!parsedPayload.success) {
      this.logger.error(`Invalid webhook schema: ${parsedPayload.error.message}`);
      throw new BadRequestException('Invalid webhook payload');
    }

    // Check if timestamp is recent (within 10 minutes)
    const webhookTime = parsedPayload.data.created_at * 1000;
    const currentTime = Date.now();
    const age = currentTime - webhookTime;
    const MAX_AGE = 10 * 60 * 1000;
    const MAX_FUTURE_SKEW = 2 * 60 * 1000;

    if (age > MAX_AGE || age < -MAX_FUTURE_SKEW) {
      this.logger.error(`Razorpay webhook timestamp rejected: age=${age}ms`);
      throw new BadRequestException('Webhook timestamp is outside accepted window');
    }
  }
}
