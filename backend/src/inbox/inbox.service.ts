import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InboxService {
  constructor(private prisma: PrismaService) {}

  async saveIncomingMessage(orgId: number, from: string, message: string) {
    // Find or create contact
    let contact = await this.prisma.contact.findFirst({
      where: { phone: from, organizationId: orgId },
    });

    if (!contact) {
      contact = await this.prisma.contact.create({
        data: {
          phone: from,
          organizationId: orgId,
        },
      });
    }

    return this.prisma.message.create({
      data: {
        content: message,
        direction: 'inbound',
        contactId: contact.id,
        organizationId: orgId,
      },
      include: { contact: true },
    });
  }

  async getMessages(orgId: number) {
    return this.prisma.message.findMany({
      where: { organizationId: orgId },
      include: { contact: true },
      orderBy: { createdAt: 'asc' },
    });
  }
}