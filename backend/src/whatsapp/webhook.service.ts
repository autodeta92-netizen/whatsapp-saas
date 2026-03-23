import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { BadRequestException, UnauthorizedException } from '../common/exceptions';
import { z } from 'zod';

const gupshupWebhookSchema = z.object({
  type: z.string().min(1),
  id: z.string().min(1).optional(),
  timestamp: z.string().datetime(),
  payload: z
    .object({
      id: z.string().optional(),
      sender: z
        .object({
          phone: z.string().min(10).optional(),
        })
        .optional(),
      payload: z
        .object({
          text: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
});

@Injectable()
export class WebhookService {
  private readonly logger = new Logger('WebhookService');
  private readonly GUPSHUP_API_KEY = process.env.GUPSHUP_API_KEY;

  /**
   * Verify Gupshup webhook signature
   * Gupshup sends HMAC-SHA256 signature in X-Gupshup-Signature header
   * Formula: HMAC-SHA256(request_body, api_key)
   */
  verifyGupshupSignature(
    body: string | Buffer,
    signature: string,
  ): boolean {
    if (!this.GUPSHUP_API_KEY) {
      this.logger.error('GUPSHUP_API_KEY not configured');
      throw new UnauthorizedException('Webhook signature verification unavailable');
    }

    if (!signature) {
      this.logger.error('Missing X-Gupshup-Signature header');
      throw new UnauthorizedException('Missing webhook signature');
    }

    try {
      // Convert body to string if it's a buffer
      const bodyString = typeof body === 'string' ? body : body.toString('utf-8');

      // Generate HMAC-SHA256 signature
      const expectedSignature = crypto
        .createHmac('sha256', this.GUPSHUP_API_KEY)
        .update(bodyString)
        .digest('hex');

      // Use timing-safe comparison to prevent timing attacks
      const isValid = this.timingSafeEqual(signature, expectedSignature);

      if (!isValid) {
        this.logger.error('Invalid webhook signature');
        throw new UnauthorizedException('Invalid webhook signature');
      }

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Webhook verification error: ${error.message}`);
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
   * Generate webhook signature for testing
   * Used in development/testing to generate valid signatures
   */
  generateTestSignature(body: string | object): string {
    if (!this.GUPSHUP_API_KEY) {
      throw new Error('GUPSHUP_API_KEY not set');
    }

    const bodyString = typeof body === 'string' ? body : JSON.stringify(body);

    return crypto
      .createHmac('sha256', this.GUPSHUP_API_KEY)
      .update(bodyString)
      .digest('hex');
  }

  /**
   * Validate webhook event structure
   */
  validateWebhookEvent(payload: any): void {
    const parsedPayload = gupshupWebhookSchema.safeParse(payload);
    if (!parsedPayload.success) {
      this.logger.error(`Invalid webhook schema: ${parsedPayload.error.message}`);
      throw new BadRequestException('Invalid webhook payload');
    }

    // Check if timestamp is recent (within 10 minutes)
    const webhookTime = new Date(parsedPayload.data.timestamp).getTime();
    const currentTime = Date.now();
    const age = currentTime - webhookTime;
    const MAX_AGE = 10 * 60 * 1000;
    const MAX_FUTURE_SKEW = 2 * 60 * 1000;

    if (age > MAX_AGE || age < -MAX_FUTURE_SKEW) {
      this.logger.error(`Webhook timestamp rejected: age=${age}ms`);
      throw new BadRequestException('Webhook timestamp is outside accepted window');
    }
  }
}
