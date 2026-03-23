import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from './queue.service';
export declare class MessageProcessor extends WorkerHost {
    private prisma;
    private queueService;
    private readonly logger;
    constructor(prisma: PrismaService, queueService: QueueService);
    process(job: Job<any>): Promise<any>;
    onCompleted(job: Job): void;
    onFailed(job: Job, error: Error): Promise<void>;
}
