import { Module } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { WhatsappController } from './whatsapp.controller';
import { PrismaService } from '../prisma/prisma.service';
import { QueueModule } from '../queue/queue.module';
import { InboxModule } from '../inbox/inbox.module';
import { CommonModule } from '../common/common.module';
import { WebhookService } from './webhook.service';
import { IdempotencyService } from './idempotency.service';

@Module({
  imports: [QueueModule, InboxModule, CommonModule],
  providers: [WhatsappService, PrismaService, WebhookService, IdempotencyService],
  controllers: [WhatsappController],
  exports: [WhatsappService, WebhookService, IdempotencyService],
})
export class WhatsappModule {}