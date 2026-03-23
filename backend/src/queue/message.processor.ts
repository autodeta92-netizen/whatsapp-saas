import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from './queue.service';

@Injectable()
@Processor('message')
export class MessageProcessor extends WorkerHost {
  private readonly logger = new Logger('MessageProcessor');

  constructor(
    private prisma: PrismaService,
    private queueService: QueueService,
  ) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    const { to, message, apiKey, appId, messageId } = job.data;

    try {
      const payload = new URLSearchParams({
        channel: 'whatsapp',
        source: appId,
        destination: to,
        message: JSON.stringify({
          type: 'text',
          text: message,
        }),
      });

      const response = await axios.post(
        `https://api.gupshup.io/sm/api/v1/msg`,
        payload.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'apikey': apiKey,
          },
        },
      );

      if (messageId) {
        await this.prisma.message.update({
          where: { id: messageId },
          data: { status: 'sent' },
        });
      }

      return response.data;
    } catch (error) {
      if (messageId) {
        await this.prisma.message.update({
          where: { id: messageId },
          data: { status: 'failed' },
        });
      }

      throw error;
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} failed: ${error.message}`);

    const attempts = job.opts.attempts || 1;
    if (job.attemptsMade >= attempts) {
      await this.queueService.addDeadLetterJob({
        sourceQueue: 'message',
        failedJobId: job.id,
        data: job.data,
        failedReason: error.message,
        attemptsMade: job.attemptsMade,
      });

      this.logger.warn(`Job ${job.id} moved to dead-letter queue`);
    }
  }
}