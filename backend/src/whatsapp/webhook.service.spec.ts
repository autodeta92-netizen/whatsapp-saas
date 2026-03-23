import { WebhookService } from './webhook.service';
import { RazorpayWebhookService } from '../billing/razorpay-webhook.service';

function buildGupshupSignature(body: string, secret: string): string {
  const crypto = require('crypto');
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

describe('Webhook security services', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('rejects gupshup signature verification when key missing', () => {
    delete process.env.GUPSHUP_API_KEY;
    const service = new WebhookService();

    expect(() => service.verifyGupshupSignature('{}', 'sig')).toThrow();
  });

  it('accepts valid gupshup signature and valid timestamp payload', () => {
    process.env.GUPSHUP_API_KEY = 'test-gupshup-secret-1234567890';
    const service = new WebhookService();

    const payload = {
      type: 'message',
      id: 'msg_1',
      timestamp: new Date().toISOString(),
      payload: {
        sender: { phone: '919999999999' },
        payload: { text: 'hello' },
      },
    };

    const body = JSON.stringify(payload);
    const signature = buildGupshupSignature(body, process.env.GUPSHUP_API_KEY);

    expect(service.verifyGupshupSignature(body, signature)).toBe(true);
    expect(() => service.validateWebhookEvent(payload)).not.toThrow();
  });

  it('rejects stale razorpay webhook payloads', () => {
    process.env.RAZORPAY_KEY_SECRET = 'razorpay-secret-1234567890';
    const service = new RazorpayWebhookService();

    const stalePayload = {
      event: 'subscription.charged',
      created_at: Math.floor((Date.now() - 11 * 60 * 1000) / 1000),
      payload: {},
    };

    expect(() => service.validateWebhookEvent(stalePayload)).toThrow();
  });
});
