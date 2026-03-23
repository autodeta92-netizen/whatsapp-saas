# Webhook Production Setup - Testing Guide

## Overview
This guide details how to test the production-grade webhook system for both Gupshup and Razorpay integrations.

## Prerequisites
- Backend running on http://localhost:3001
- GUPSHUP_API_KEY set in environment (for signature verification)
- RAZORPAY_KEY_SECRET set in environment (for Razorpay webhooks)

## 1. Gupshup Webhook Testing

### Generate Valid Signature
```bash
# Install required packages if not already installed
npm list crypto

# Generate signature for testing
node -e "
const crypto = require('crypto');
const apiKey = 'your-gupshup-api-key';
const body = JSON.stringify({
  type: 'message',
  id: 'msg_123',
  timestamp: new Date().toISOString(),
  payload: {
    sender: { phone: '919876543210' },
    payload: { text: 'Hello from Gupshup' }
  }
});
const signature = crypto.createHmac('sha256', apiKey).update(body).digest('hex');
console.log('Body:', body);
console.log('Signature:', signature);
"
```

### Test Webhook with Valid Signature
```bash
curl -X POST http://localhost:3001/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -H "X-Gupshup-Signature: <SIGNATURE_FROM_ABOVE>" \
  -d '{
    "type": "message",
    "id": "msg_123",
    "timestamp": "2026-03-23T07:39:42Z",
    "payload": {
      "sender": { "phone": "919876543210" },
      "payload": { "text": "Hello from Gupshup" }
    }
  }'
```

### Expected Response
```json
{
  "success": true,
  "message": "Webhook message processed",
  "code": "WEBHOOK_OK",
  "data": {
    "messageId": "msg_123",
    "processed": true
  },
  "timestamp": "2026-03-23T07:39:42.123Z"
}
```

### Test Duplicate Request (Idempotency)
Send the exact same request with the same messageId twice. The second request should return cached response:
```bash
# First request
curl -X POST http://localhost:3001/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -H "X-Gupshup-Signature: <SIGNATURE>" \
  -d '{"type": "message", "id": "msg_123", ...}'

# Second request (duplicate)
# Should get same response with "processed: true" from cache
```

### Test Invalid Signature
```bash
curl -X POST http://localhost:3001/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -H "X-Gupshup-Signature: invalid_signature_12345" \
  -d '{"type": "message", "id": "msg_456", ...}'

# Expected: 401 Unauthorized - Invalid webhook signature
```

### Test Missing Signature
```bash
curl -X POST http://localhost:3001/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -d '{"type": "message", "id": "msg_789", ...}'

# Expected: 401 Unauthorized - Missing webhook signature
```

## 2. Razorpay Webhook Testing

### Generate Valid Signature
```bash
node -e "
const crypto = require('crypto');
const keySecret = 'your-razorpay-key-secret';
const body = JSON.stringify({
  event: 'subscription.authenticated',
  created_at: Math.floor(Date.now() / 1000),
  payload: {
    payment: {
      id: 'pay_123456789'
    }
  }
});
const signature = crypto.createHmac('sha256', keySecret).update(body).digest('hex');
console.log('Body:', body);
console.log('Signature:', signature);
"
```

### Test Razorpay Webhook
```bash
curl -X POST http://localhost:3001/billing/webhook \
  -H "Content-Type: application/json" \
  -H "X-Razorpay-Signature: <SIGNATURE_FROM_ABOVE>" \
  -d '{
    "event": "subscription.authenticated",
    "created_at": 1711188182,
    "payload": {
      "payment": {
        "id": "pay_123456789",
        "amount": 99900,
        "currency": "INR"
      }
    }
  }'
```

### Expected Response
```json
{
  "success": true,
  "message": "Webhook processed",
  "code": "WEBHOOK_OK",
  "data": {
    "processed": true
  },
  "timestamp": "2026-03-23T07:39:42.123Z"
}
```

## 3. Rate Limiting Tests

### Test Rate Limiting (100 req/min per user)
```bash
# First 100 requests succeed
for i in {1..100}; do
  curl -X GET http://localhost:3001/user/profile \
    -H "Authorization: Bearer YOUR_JWT_TOKEN"
done

# Request 101 should fail with 429
curl -X GET http://localhost:3001/user/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
# Expected: 429 Too Many Requests
```

### Test SMS Rate Limiting (1000/day per user)
```bash
# Generate JWT token with your userId
# Then send 1000+ messages and verify limit enforcement
for i in {1..1001}; do
  curl -X POST http://localhost:3001/whatsapp/send \
    -H "Authorization: Bearer YOUR_JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "to": "919876543210",
      "message": "Test message '"$i"'"
    }'
done

# Request 1001 should fail with 429
# Expected: {success: false, code: "RATE_LIMIT_EXCEEDED"}
```

## 4. Error Handling Tests

### Test Invalid JWT
```bash
curl -X GET http://localhost:3001/user/profile \
  -H "Authorization: Bearer invalid_token"

# Expected: 401 Unauthorized
```

### Test Missing Required Fields
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Expected: 400 Bad Request - Missing password field
```

### Test Expired Webhook
```bash
# Create webhook payload with timestamp > 10 minutes old
const pastTime = new Date(Date.now() - 11 * 60 * 1000);

curl -X POST http://localhost:3001/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -H "X-Gupshup-Signature: <SIGNATURE>" \
  -d "{
    \"type\": \"message\",
    \"timestamp\": \"$pastTime.toISOString()\",
    ...
  }"

# Expected: 400 Bad Request - Webhook timestamp expired
```

## 5. Monitoring and Debugging

### Check Application Logs
```bash
# View logs with timestamps
tail -f logs/combined.log

# Check error logs
tail -f logs/error.log
```

### Health Check Endpoint
```bash
curl http://localhost:3001/health

# Expected:
# {success: true, message: "OK", code: "HEALTH_OK"}
```

### Check Redis Queue Status
```bash
# If Bull Board is enabled
curl http://localhost:3001/admin/queues
```

## 6. Performance Testing

### Load Test Webhooks (using Apache Bench)
```bash
# Prepare a webhook payload and signature
# Create test file: webhook.json
# Run: ab -n 1000 -c 10 -p webhook.json -H "X-Gupshup-Signature: <sig>" http://localhost:3001/whatsapp/webhook
```

### Monitor Idempotency Cache
```bash
# Add debug logging to see cache size
# Watch cache metrics: Size, TTL, Hit Rate
```

## 7. Production Deployment Checklist

- [ ] Set GUPSHUP_API_KEY in production environment
- [ ] Set RAZORPAY_KEY_SECRET in production environment
- [ ] Enable HTTPS for all webhook endpoints
- [ ] Configure webhook endpoint URLs in Gupshup dashboard
- [ ] Configure webhook endpoint URLs in Razorpay dashboard
- [ ] Set up monitoring and alerting for webhook failures
- [ ] Test webhook retries (Gupshup/Razorpay will retry on failure)
- [ ] Enable request logging for audit trail
- [ ] Set up backup/failover for webhook processing
- [ ] Document webhook IP addresses (Gupshup/Razorpay) and whitelist if needed

## 8. Troubleshooting

### 401 Unauthorized - Invalid Signature
**Solution**: Verify that:
1. API key is correctly set in environment
2. Signature is computed on exact request body (no formatting changes)
3. Header name is exactly "X-Gupshup-Signature" (case-sensitive for some systems)

### 429 Too Many Requests
**Solution**:
1. Check rate limit config in /rate-limit/rate-limit.service.ts
2. Use different user IDs for load testing
3. Implement exponential backoff in client

### Duplicate Processing
If idempotency is not working:
1. Check that IdempotencyService is initialized
2. Verify messageId is unique across requests
3. Clear cache if needed (restart application)

### Webhook Not Received
1. Check firewall rules allow incoming connections
2. Verify webhook URL is publicly accessible
3. Check application logs for incoming requests
4. Verify signature matches expected format
