import { Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { BadRequestException } from '../common/exceptions';

type IdempotencyRecord = {
  processed: boolean;
  response?: any;
};

@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger('IdempotencyService');
  private readonly DEFAULT_TTL = 24 * 60 * 60 * 1000; // 24 hours
  private readonly redis: Redis;
  private readonly keyPrefix = 'idempotency';

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      ...(process.env.REDIS_TLS === 'true'
        ? {
            tls: {
              rejectUnauthorized: process.env.REDIS_TLS_REJECT_UNAUTHORIZED !== 'false',
            },
          }
        : {}),
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });

    this.redis.connect().catch((error) => {
      this.logger.error(`Redis connection failed for idempotency: ${error.message}`);
    });
  }

  /**
   * Check if a request with this idempotency key has already been processed
   */
  async isProcessed(
    idempotencyKey: string,
  ): Promise<{ processed: boolean; response?: any }> {
    const key = this.buildKey(idempotencyKey);
    const cached = await this.redis.get(key);
    if (!cached) {
      return { processed: false };
    }

    const parsed = JSON.parse(cached) as IdempotencyRecord;
    return {
      processed: parsed.processed,
      response: parsed.response,
    };
  }

  /**
   * Mark a request as processed and store the response
   */
  async markProcessed(
    idempotencyKey: string,
    response?: any,
  ): Promise<void> {
    const key = this.buildKey(idempotencyKey);
    await this.redis.set(key, JSON.stringify({
      response,
      processed: true,
    }), 'PX', this.DEFAULT_TTL);

    this.logger.debug(`Marked webhook ${idempotencyKey} as processed`);
  }

  /**
   * Mark a request as failed
   */
  async markFailed(
    idempotencyKey: string,
    error?: string,
  ): Promise<void> {
    const key = this.buildKey(idempotencyKey);
    await this.redis.set(key, JSON.stringify({
      processed: false,
    }), 'PX', 5 * 60 * 1000);

    this.logger.debug(`Marked webhook ${idempotencyKey} as failed: ${error}`);
  }

  /**
   * Generate idempotency key from webhook payload
   * Uses event id or message id + timestamp
   */
  generateKey(payload: any, source: 'gupshup' | 'razorpay'): string {
    if (source === 'gupshup') {
      // Gupshup uses 'id' field for messages
      const id = payload?.id || payload?.payload?.id;
      if (!id) {
        throw new BadRequestException('Missing webhook id for idempotency');
      }
      return `gupshup_${id}`;
    } else if (source === 'razorpay') {
      // Razorpay uses 'id' field in payload
      const id =
        payload?.payload?.payment?.id ||
        payload?.payload?.subscription?.entity?.id ||
        payload?.id;

      if (!id) {
        throw new BadRequestException('Missing webhook id for idempotency');
      }

      return `razorpay_${payload?.event || 'event'}_${id}`;
    }

    throw new Error(`Unknown webhook source: ${source}`);
  }

  private buildKey(idempotencyKey: string): string {
    return `${this.keyPrefix}:${idempotencyKey}`;
  }
}

