import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import * as csv from 'csv-parser';
import { Readable } from 'stream';
import { BadRequestException } from '../common/exceptions';

type ParsedContact = {
  name?: string;
  phone: string;
  email?: string;
  organizationId: number;
};

@Injectable()
export class ContactsService {
  constructor(
    private prisma: PrismaService,
    private queueService: QueueService,
  ) {}

  async uploadContacts(orgId: number, file: Express.Multer.File) {
    if (!file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Uploaded CSV is empty');
    }

    if (file.buffer.includes(0)) {
      throw new BadRequestException('Invalid file content: binary data detected');
    }

    const contacts: ParsedContact[] = [];
    let hasPhoneHeader = false;
    const stream = Readable.from(file.buffer);

    return new Promise((resolve, reject) => {
      stream
        .pipe(csv.default())
        .on('headers', (headers: string[]) => {
          hasPhoneHeader = headers.some((header) => header.trim().toLowerCase() === 'phone');
        })
        .on('data', (data) => {
          const phone = this.normalizePhone(data.phone);
          if (!phone) {
            return;
          }

          contacts.push({
            name: data.name?.trim() || undefined,
            phone,
            email: data.email?.trim() || undefined,
            organizationId: orgId,
          });
        })
        .on('end', async () => {
          try {
            if (!hasPhoneHeader) {
              throw new BadRequestException('CSV must include a phone column');
            }

            if (contacts.length === 0) {
              throw new BadRequestException('No valid contacts found in CSV');
            }

            const uniqueContacts = contacts.filter(
              (contact, index, self) =>
                index === self.findIndex((candidate) => candidate.phone === contact.phone),
            );

            const existingContacts = await this.prisma.contact.findMany({
              where: {
                organizationId: orgId,
                phone: { in: uniqueContacts.map((contact) => contact.phone) },
              },
              select: { phone: true },
            });

            const existingPhoneSet = new Set(existingContacts.map((contact) => contact.phone));
            const queuedContacts = uniqueContacts.filter((contact) => !existingPhoneSet.has(contact.phone));

            if (queuedContacts.length > 0) {
              await this.queueService.addContactJob({ contacts: queuedContacts, orgId });
            }

            resolve({
              queued: queuedContacts.length,
              duplicates: uniqueContacts.length - queuedContacts.length,
              processedRows: contacts.length,
            });
          } catch (error) {
            reject(error);
          }
        })
        .on('error', reject);
    });
  }

  async getContacts(orgId: number) {
    return this.prisma.contact.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: 'desc' },
    });
  }

  private normalizePhone(value: string | undefined): string | null {
    const digits = (value || '').replace(/[^\d+]/g, '');
    const normalized = digits.startsWith('+') ? `+${digits.slice(1).replace(/\D/g, '')}` : digits.replace(/\D/g, '');
    return normalized.length >= 10 ? normalized : null;
  }
}