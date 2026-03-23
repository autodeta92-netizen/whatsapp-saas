import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { JobsOptions, Queue } from 'bullmq';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('message') private messageQueue: Queue,
    @InjectQueue('contact') private contactQueue: Queue,
    @InjectQueue('dead-letter') private deadLetterQueue: Queue,
  ) {}

  async addMessageJob(data: any, options?: JobsOptions) {
    // BullMQ rejects custom job IDs that contain ':', so use dash-delimited IDs.
    const messageJobId = data?.messageId ? `message-${data.messageId}` : undefined;

    return this.messageQueue.add('send-message', data, {
      delay: 1000, // 1 second delay
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: {
        age: 60 * 60 * 24,
      },
      removeOnFail: {
        age: 60 * 60 * 24 * 7,
      },
      jobId: options?.jobId || messageJobId,
      ...options,
    });
  }

  async addContactJob(data: any) {
    const contactJobId = `contact-${data.orgId}-${data.contacts?.length || 0}-${Date.now()}`;
    return this.contactQueue.add('process-contacts', data, {
      jobId: contactJobId,
      attempts: 3,
      backoff: {
        type: 'fixed',
        delay: 1000,
      },
      removeOnComplete: {
        age: 60 * 60 * 24,
      },
      removeOnFail: {
        age: 60 * 60 * 24 * 7,
      },
    });
  }

  async addDeadLetterJob(data: any, options?: JobsOptions) {
    return this.deadLetterQueue.add('dead-message', data, {
      attempts: 1,
      removeOnComplete: {
        age: 60 * 60 * 24 * 14,
      },
      removeOnFail: {
        age: 60 * 60 * 24 * 30,
      },
      ...options,
    });
  }
}