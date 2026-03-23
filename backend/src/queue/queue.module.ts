import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QueueService } from './queue.service';
import { MessageProcessor } from './message.processor';
import { ContactProcessor } from './contact.processor';
import { PrismaService } from '../prisma/prisma.service';

function getRedisConnectionConfig() {
  const tlsEnabled = process.env.REDIS_TLS === 'true';

  return {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT || 6379),
    password: process.env.REDIS_PASSWORD || undefined,
    ...(tlsEnabled
      ? {
          tls: {
            rejectUnauthorized: process.env.REDIS_TLS_REJECT_UNAUTHORIZED !== 'false',
          },
        }
      : {}),
  };
}

@Module({
  imports: [
    BullModule.forRoot({
      connection: getRedisConnectionConfig(),
    }),
    BullModule.registerQueue({
      name: 'message',
    }),
    BullModule.registerQueue({
      name: 'contact',
    }),
    BullModule.registerQueue({
      name: 'dead-letter',
    }),
  ],
  providers: [QueueService, MessageProcessor, ContactProcessor, PrismaService],
  exports: [QueueService],
})
export class QueueModule {}