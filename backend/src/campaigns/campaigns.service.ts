import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { BadRequestException, NotFoundException } from '../common/exceptions';

@Injectable()
export class CampaignsService {
  constructor(
    private prisma: PrismaService,
    private whatsappService: WhatsappService,
  ) {}

  async createCampaign(orgId: number, data: any) {
    const contacts = await this.prisma.contact.findMany({
      where: {
        organizationId: orgId,
        optOut: false,
        ...(data.contactIds?.length ? { id: { in: data.contactIds } } : {}),
      },
    });

    if (contacts.length === 0) {
      throw new BadRequestException('No eligible contacts selected for this campaign');
    }

    const campaign = await this.prisma.campaign.create({
      data: {
        name: data.name,
        template: data.template,
        type: data.type,
        scheduledAt: data.scheduledAt,
        organizationId: orgId,
      },
    });

    await this.prisma.message.createMany({
      data: contacts.map((contact) => ({
        content: this.personalizeMessage(data.template, contact),
        status: 'pending',
        direction: 'outbound',
        contactId: contact.id,
        campaignId: campaign.id,
        organizationId: orgId,
      })),
    });

    return this.getCampaignById(campaign.id, orgId);
  }

  async sendCampaign(campaignId: number, orgId?: number) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        messages: {
          include: { contact: true },
        },
      },
    });

    if (!campaign || (orgId && campaign.organizationId !== orgId)) {
      throw new NotFoundException('Campaign');
    }

    const pendingMessages = campaign.messages.filter((message) => ['pending', 'failed'].includes(message.status));

    for (const message of pendingMessages) {
      await this.whatsappService.queueExistingMessage(
        campaign.organizationId,
        message.id,
        message.contact.phone,
        message.content,
      );
    }

    await this.prisma.campaign.update({
      where: { id: campaignId },
      data: { status: pendingMessages.length > 0 ? 'running' : campaign.status },
    });

    return this.getCampaignById(campaignId, campaign.organizationId);
  }

  private personalizeMessage(template: string, contact: any): string {
    return template.replace(/{{name}}/g, contact.name || '');
  }

  async getCampaigns(orgId: number) {
    const campaigns = await this.prisma.campaign.findMany({
      where: { organizationId: orgId },
      include: {
        messages: {
          select: { status: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return campaigns.map((campaign) => {
      const sentCount = campaign.messages.filter((message) => message.status === 'sent').length;
      const failedCount = campaign.messages.filter((message) => message.status === 'failed').length;
      const totalCount = campaign.messages.length;
      const remainingCount = Math.max(totalCount - sentCount - failedCount, 0);
      const progressPercent = totalCount === 0 ? 0 : Math.round(((sentCount + failedCount) / totalCount) * 100);
      const status = progressPercent === 100
        ? 'completed'
        : sentCount + failedCount > 0
          ? 'running'
          : campaign.status === 'draft'
            ? 'draft'
            : 'pending';

      return {
        ...campaign,
        status,
        sentCount,
        failedCount,
        remainingCount,
        totalCount,
        progressPercent,
      };
    });
  }

  async getCampaignById(campaignId: number, orgId: number) {
    const campaigns = await this.getCampaigns(orgId);
    const campaign = campaigns.find((item) => item.id === campaignId);

    if (!campaign) {
      throw new NotFoundException('Campaign');
    }

    return campaign;
  }
}