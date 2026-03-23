"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const queue_service_1 = require("./queue.service");
describe('QueueService', () => {
    const messageQueue = { add: jest.fn() };
    const contactQueue = { add: jest.fn() };
    const deadLetterQueue = { add: jest.fn() };
    const service = new queue_service_1.QueueService(messageQueue, contactQueue, deadLetterQueue);
    beforeEach(() => {
        jest.clearAllMocks();
        messageQueue.add.mockResolvedValue({ id: 'job-1' });
        contactQueue.add.mockResolvedValue({ id: 'job-2' });
        deadLetterQueue.add.mockResolvedValue({ id: 'job-3' });
    });
    it('adds deduplicated message jobs with retries', async () => {
        await service.addMessageJob({ messageId: 1001, to: '+919999999999' });
        expect(messageQueue.add).toHaveBeenCalledWith('send-message', expect.any(Object), expect.objectContaining({
            attempts: 5,
            jobId: 'message:1001',
        }));
    });
    it('adds dead-letter jobs', async () => {
        await service.addDeadLetterJob({ failedJobId: 'abc' });
        expect(deadLetterQueue.add).toHaveBeenCalledWith('dead-message', { failedJobId: 'abc' }, expect.objectContaining({ attempts: 1 }));
    });
});
//# sourceMappingURL=queue.service.spec.js.map