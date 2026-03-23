import { Module } from '@nestjs/common';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { PrismaService } from '../prisma/prisma.service';
import { OrganizationModule } from '../organization/organization.module';
import { CommonModule } from '../common/common.module';
import { RazorpayWebhookService } from './razorpay-webhook.service';
import { WhatsappModule } from '../whatsapp/whatsapp.module';

@Module({
  imports: [OrganizationModule, CommonModule, WhatsappModule],
  providers: [BillingService, PrismaService, RazorpayWebhookService],
  controllers: [BillingController],
  exports: [BillingService, RazorpayWebhookService],
})
export class BillingModule {}