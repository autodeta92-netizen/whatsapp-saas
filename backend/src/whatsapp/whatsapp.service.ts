import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { decrypt, encrypt } from '../common/encryption';
import { BadRequestException, ForbiddenException, NotFoundException } from '../common/exceptions';

type SendMessageOptions = {
  campaignId?: number;
};

@Injectable()
export class WhatsappService {
  constructor(
    private prisma: PrismaService,
    private queueService: QueueService,
  ) {}

  async addKey(orgId: number, appName: string, apiKey: string, appId: string) {
    const encryptedKey = encrypt(apiKey);

    return this.prisma.whatsappKey.create({
      data: {
        appName,
        apiKey: apiKey.slice(-4),
        appId,
        encryptedKey,
        organizationId: orgId,
      },
    });
  }

  async sendMessage(orgId: number, to: string, message: string, options: SendMessageOptions = {}) {
    await this.assertPlanLimit(orgId);

    const key = await this.getActiveKey(orgId);
    const normalizedPhone = this.normalizePhone(to);
    if (!normalizedPhone) {
      throw new BadRequestException('Invalid phone number format');
    }

    const contact = await this.prisma.contact.upsert({
      where: {
        phone_organizationId: {
          phone: normalizedPhone,
          organizationId: orgId,
        },
      },
      update: {},
      create: {
        phone: normalizedPhone,
        organizationId: orgId,
      },
    });

    const outboundMessage = await this.prisma.message.create({
      data: {
        content: message,
        status: 'pending',
        direction: 'outbound',
        contactId: contact.id,
        campaignId: options.campaignId,
        organizationId: orgId,
      },
      include: { contact: true },
    });

    await this.queueService.addMessageJob({
      orgId,
      to: normalizedPhone,
      message,
      apiKey: decrypt(key.encryptedKey),
      appId: key.appId,
      messageId: outboundMessage.id,
    });

    return outboundMessage;
  }

  async queueExistingMessage(orgId: number, messageId: number, to: string, message: string) {
    const key = await this.getActiveKey(orgId);
    const normalizedPhone = this.normalizePhone(to);
    if (!normalizedPhone) {
      throw new BadRequestException('Invalid phone number format');
    }

    await this.queueService.addMessageJob({
      orgId,
      to: normalizedPhone,
      message,
      apiKey: decrypt(key.encryptedKey),
      appId: key.appId,
      messageId,
    });

    return this.prisma.message.update({
      where: { id: messageId },
      data: { status: 'pending' },
    });
  }

  async resolveOrganizationIdFromWebhook(payload: any) {
    const candidateAppIds = [
      payload?.app,
      payload?.appId,
      payload?.source,
      payload?.payload?.app,
      payload?.payload?.appId,
      payload?.payload?.source,
      payload?.payload?.sender?.app,
    ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0);

    for (const appId of candidateAppIds) {
      const key = await this.prisma.whatsappKey.findFirst({
        where: { appId },
        select: { organizationId: true },
      });

      if (key) {
        return key.organizationId;
      }
    }

    const organizations = await this.prisma.whatsappKey.findMany({
      distinct: ['organizationId'],
      select: { organizationId: true },
      take: 2,
    });

    if (organizations.length === 1) {
      return organizations[0].organizationId;
    }

    throw new BadRequestException('Unable to resolve organization for webhook payload');
  }

  private async getActiveKey(orgId: number) {
    const key = await this.prisma.whatsappKey.findFirst({
      where: { organizationId: orgId },
      orderBy: { createdAt: 'desc' },
    });

    if (!key) {
      throw new NotFoundException('WhatsApp key');
    }

    return key;
  }

  private normalizePhone(value: string): string | null {
    const digits = value.replace(/[^\d+]/g, '');
    const normalized = digits.startsWith('+') ? `+${digits.slice(1).replace(/\D/g, '')}` : digits.replace(/\D/g, '');
    return normalized.length >= 10 ? normalized : null;
  }

  private async assertPlanLimit(orgId: number) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: orgId },
      select: { plan: true },
    });

    const plan = organization?.plan || 'starter';
    const planLimit = {
      starter: 1000,
      growth: 10000,
      enterprise: Number.POSITIVE_INFINITY,
      pro: 10000,
    }[plan] ?? 1000;

    if (!Number.isFinite(planLimit)) {
      return;
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const sentThisMonth = await this.prisma.message.count({
      where: {
        organizationId: orgId,
        direction: 'outbound',
        createdAt: { gte: startOfMonth },
      },
    });

    if (sentThisMonth >= planLimit) {
      throw new ForbiddenException('Plan message limit reached. Please upgrade your subscription.');
    }
  }
}