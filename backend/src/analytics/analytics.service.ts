import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getCampaignStats(orgId: number) {
    const campaigns = await this.prisma.campaign.findMany({
      where: { organizationId: orgId },
      include: { messages: true },
    });

    return campaigns.map((campaign) => ({
      id: campaign.id,
      name: campaign.name,
      sent: campaign.messages.filter((m) => m.status === 'sent').length,
      delivered: campaign.messages.filter((m) => m.status === 'delivered').length,
      failed: campaign.messages.filter((m) => m.status === 'failed').length,
    }));
  }

  async getMessageStats(orgId: number) {
    const messages = await this.prisma.message.findMany({
      where: { organizationId: orgId },
    });

    return {
      total: messages.length,
      sent: messages.filter((m) => m.status === 'sent').length,
      delivered: messages.filter((m) => m.status === 'delivered').length,
      failed: messages.filter((m) => m.status === 'failed').length,
    };
  }
}