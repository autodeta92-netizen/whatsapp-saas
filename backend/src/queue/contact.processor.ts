import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
@Processor('contact')
export class ContactProcessor extends WorkerHost {
  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    const { contacts, orgId } = job.data;

    for (const contact of contacts) {
      await this.prisma.contact.upsert({
        where: {
          phone_organizationId: {
            phone: contact.phone,
            organizationId: orgId,
          },
        },
        update: contact,
        create: contact,
      });
    }

    return { processed: contacts.length };
  }
}