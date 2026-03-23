import { Injectable } from '@nestjs/common';
import { RateLimitException } from '../exceptions';

interface RateLimitStore {
  [key: string]: { count: number; resetAt: number };
}

@Injectable()
export class RateLimitService {
  private globalStore: RateLimitStore = {};
  private perUserStore: Map<number, RateLimitStore> = new Map();

  private readonly GLOBAL_LIMIT = 10000; // requests per minute
  private readonly GLOBAL_WINDOW = 60 * 1000; // 1 minute

  private readonly USER_LIMIT = 100; // requests per minute per user
  private readonly USER_WINDOW = 60 * 1000; // 1 minute

  private readonly SMS_LIMIT = 1000; // messages per day per user
  private readonly SMS_WINDOW = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Check global rate limit
   */
  checkGlobalLimit(identifier: string): void {
    const now = Date.now();
    const key = `global:${identifier}`;

    if (!this.globalStore[key]) {
      this.globalStore[key] = { count: 0, resetAt: now + this.GLOBAL_WINDOW };
    }

    const entry = this.globalStore[key];

    if (now > entry.resetAt) {
      entry.count = 0;
      entry.resetAt = now + this.GLOBAL_WINDOW;
    }

    if (entry.count >= this.GLOBAL_LIMIT) {
      throw new RateLimitException(`Global rate limit exceeded`);
    }

    entry.count++;
  }

  /**
   * Check per-user rate limit
   */
  checkUserLimit(userId: number, endpoint: string): void {
    const now = Date.now();
    const key = `${endpoint}`;

    if (!this.perUserStore.has(userId)) {
      this.perUserStore.set(userId, {});
    }

    const userStore = this.perUserStore.get(userId)!;

    if (!userStore[key]) {
      userStore[key] = { count: 0, resetAt: now + this.USER_WINDOW };
    }

    const entry = userStore[key];

    if (now > entry.resetAt) {
      entry.count = 0;
      entry.resetAt = now + this.USER_WINDOW;
    }

    if (entry.count >= this.USER_LIMIT) {
      throw new RateLimitException(`Rate limit for ${endpoint} exceeded`);
    }

    entry.count++;
  }

  /**
   * Check SMS/message rate limit
   */
  checkSmsLimit(userId: number, smsCount: number = 1): void {
    const now = Date.now();
    const key = `sms:${userId}`;

    if (!this.globalStore[key]) {
      this.globalStore[key] = { count: 0, resetAt: now + this.SMS_WINDOW };
    }

    const entry = this.globalStore[key];

    if (now > entry.resetAt) {
      entry.count = 0;
      entry.resetAt = now + this.SMS_WINDOW;
    }

    if (entry.count + smsCount > this.SMS_LIMIT) {
      throw new RateLimitException(
        `SMS limit exceeded. Daily limit: ${this.SMS_LIMIT}, sent: ${entry.count}, requested: ${smsCount}`,
      );
    }

    entry.count += smsCount;
  }

  /**
   * Get current limits
   */
  getLimits(userId: number): {
    smsToday: number;
    smsLimit: number;
  } {
    const key = `sms:${userId}`;
    const entry = this.globalStore[key];
    return {
      smsToday: entry?.count || 0,
      smsLimit: this.SMS_LIMIT,
    };
  }
}