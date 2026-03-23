import { Controller, Post, Body, Request, UseGuards, UseInterceptors } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WhatsappService } from './whatsapp.service';
import { InboxGateway } from '../inbox/inbox.gateway';
import { InboxService } from '../inbox/inbox.service';
import { validateSchema, AddWhatsAppKeyDtoSchema, SendMessageDtoSchema } from '../common/dtos/validation.schema';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
import { WebhookSignatureInterceptor } from './webhook-signature.interceptor';
import { WebhookService } from './webhook.service';
import { IdempotencyService } from './idempotency.service';
import { Logger } from '@nestjs/common';
import { BadRequestException } from '../common/exceptions';

@Controller('whatsapp')
export class WhatsappController {
  private readonly logger = new Logger('WhatsappController');

  constructor(
    private whatsappService: WhatsappService,
    private inboxService: InboxService,
    private inboxGateway: InboxGateway,
    private rateLimitService: RateLimitService,
    private webhookService: WebhookService,
    private idempotencyService: IdempotencyService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('key')
  async addKey(
    @Request() req,
    @Body() body: any,
  ) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/whatsapp/key');
    const validatedData = validateSchema(AddWhatsAppKeyDtoSchema, body);
    const result = await this.whatsappService.addKey(
      req.user.orgId,
      validatedData.appName,
      validatedData.apiKey,
      validatedData.appId,
    );
    return createSuccessResponse(result, 'WhatsApp key added', 'KEY_ADDED');
  }

  @UseGuards(JwtAuthGuard)
  @Post('send')
  async sendMessage(
    @Request() req,
    @Body() body: any,
  ) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/whatsapp/send');
    this.rateLimitService.checkSmsLimit(req.user.userId, 1);
    
    const validatedData = validateSchema(SendMessageDtoSchema, body);
    const outboundMessage = await this.whatsappService.sendMessage(
      req.user.orgId,
      validatedData.to,
      validatedData.message,
    );
    this.inboxGateway.emitMessage(req.user.orgId, outboundMessage);
    
    return createSuccessResponse(outboundMessage, 'Message queued successfully', 'MESSAGE_QUEUED');
  }

  @UseInterceptors(WebhookSignatureInterceptor)
  @Post('webhook')
  async handleWebhook(@Request() req, @Body() payload: any) {
    // Generate idempotency key
    const idempotencyKey = this.idempotencyService.generateKey(payload, 'gupshup');

    // Check if already processed
    const { processed, response } = await this.idempotencyService.isProcessed(
      idempotencyKey,
    );
    if (processed) {
      this.logger.debug(`Webhook ${idempotencyKey} already processed, returning cached response`);
      return response;
    }

    try {
      // Validate webhook event structure
      this.webhookService.validateWebhookEvent(payload);

      if (payload.type === 'message' && payload.payload) {
        const message = payload.payload;
        
        // Extract message details
        const senderPhone = message.sender?.phone;
        const messageText = message.payload?.text;
        const messageId = message.id;

        if (!senderPhone || !messageText) {
          throw new BadRequestException('Invalid message format');
        }

        const orgId = await this.whatsappService.resolveOrganizationIdFromWebhook(payload);

        // Save incoming message to inbox
        try {
          const savedMessage = await this.inboxService.saveIncomingMessage(
            orgId,
            senderPhone,
            messageText,
          );
          this.inboxGateway.emitMessage(orgId, savedMessage);

          const successResponse = createSuccessResponse(
            { messageId, processed: true },
            'Webhook message processed',
            'WEBHOOK_OK',
          );
          await this.idempotencyService.markProcessed(idempotencyKey, successResponse);
          return successResponse;
        } catch (error) {
          this.logger.error(`Error processing webhook message: ${error.message}`);
          await this.idempotencyService.markFailed(idempotencyKey, error.message);
          throw error;
        }
      }

      const okResponse = createSuccessResponse(null, 'Webhook received', 'WEBHOOK_OK');
      await this.idempotencyService.markProcessed(idempotencyKey, okResponse);
      return okResponse;
    } catch (error) {
      this.logger.error(`Webhook processing error: ${error.message}`);
      await this.idempotencyService.markFailed(idempotencyKey, error.message);
      throw error;
    }
  }
}