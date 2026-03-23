import { QueueService } from './queue.service';

describe('QueueService', () => {
  const messageQueue = { add: jest.fn() } as any;
  const contactQueue = { add: jest.fn() } as any;
  const deadLetterQueue = { add: jest.fn() } as any;
  const service = new QueueService(messageQueue, contactQueue, deadLetterQueue);

  beforeEach(() => {
    jest.clearAllMocks();
    messageQueue.add.mockResolvedValue({ id: 'job-1' });
    contactQueue.add.mockResolvedValue({ id: 'job-2' });
    deadLetterQueue.add.mockResolvedValue({ id: 'job-3' });
  });

  it('adds deduplicated message jobs with retries', async () => {
    await service.addMessageJob({ messageId: 1001, to: '+919999999999' });

    expect(messageQueue.add).toHaveBeenCalledWith(
      'send-message',
      expect.any(Object),
      expect.objectContaining({
        attempts: 5,
        jobId: 'message:1001',
      }),
    );
  });

  it('adds dead-letter jobs', async () => {
    await service.addDeadLetterJob({ failedJobId: 'abc' });

    expect(deadLetterQueue.add).toHaveBeenCalledWith(
      'dead-message',
      { failedJobId: 'abc' },
      expect.objectContaining({ attempts: 1 }),
    );
  });
});
