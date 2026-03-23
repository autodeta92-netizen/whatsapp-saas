"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const webhook_service_1 = require("./webhook.service");
const razorpay_webhook_service_1 = require("../billing/razorpay-webhook.service");
function buildGupshupSignature(body, secret) {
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
        const service = new webhook_service_1.WebhookService();
        expect(() => service.verifyGupshupSignature('{}', 'sig')).toThrow();
    });
    it('accepts valid gupshup signature and valid timestamp payload', () => {
        process.env.GUPSHUP_API_KEY = 'test-gupshup-secret-1234567890';
        const service = new webhook_service_1.WebhookService();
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
        const service = new razorpay_webhook_service_1.RazorpayWebhookService();
        const stalePayload = {
            event: 'subscription.charged',
            created_at: Math.floor((Date.now() - 11 * 60 * 1000) / 1000),
            payload: {},
        };
        expect(() => service.validateWebhookEvent(stalePayload)).toThrow();
    });
});
//# sourceMappingURL=webhook.service.spec.js.map