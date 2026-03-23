import { JobsOptions, Queue } from 'bullmq';
export declare class QueueService {
    private messageQueue;
    private contactQueue;
    private deadLetterQueue;
    constructor(messageQueue: Queue, contactQueue: Queue, deadLetterQueue: Queue);
    addMessageJob(data: any, options?: JobsOptions): Promise<import("bullmq").Job<any, any, string>>;
    addContactJob(data: any): Promise<import("bullmq").Job<any, any, string>>;
    addDeadLetterJob(data: any, options?: JobsOptions): Promise<import("bullmq").Job<any, any, string>>;
}
