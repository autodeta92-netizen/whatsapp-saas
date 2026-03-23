import { Module } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { PrismaService } from '../prisma/prisma.service';
import { QueueModule } from '../queue/queue.module';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [QueueModule, WhatsappModule, CommonModule],
  providers: [CampaignsService, PrismaService],
  controllers: [CampaignsController],
  exports: [CampaignsService],
})
export class CampaignsModule {}