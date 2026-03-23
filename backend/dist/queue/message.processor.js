"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const bullmq_2 = require("bullmq");
const axios_1 = __importDefault(require("axios"));
const prisma_service_1 = require("../prisma/prisma.service");
const queue_service_1 = require("./queue.service");
let MessageProcessor = class MessageProcessor extends bullmq_1.WorkerHost {
    constructor(prisma, queueService) {
        super();
        this.prisma = prisma;
        this.queueService = queueService;
        this.logger = new common_1.Logger('MessageProcessor');
    }
    async process(job) {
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
            const response = await axios_1.default.post(`https://api.gupshup.io/sm/api/v1/msg`, payload.toString(), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'apikey': apiKey,
                },
            });
            if (messageId) {
                await this.prisma.message.update({
                    where: { id: messageId },
                    data: { status: 'sent' },
                });
            }
            return response.data;
        }
        catch (error) {
            if (messageId) {
                await this.prisma.message.update({
                    where: { id: messageId },
                    data: { status: 'failed' },
                });
            }
            throw error;
        }
    }
    onCompleted(job) {
        this.logger.log(`Job ${job.id} completed`);
    }
    async onFailed(job, error) {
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
};
exports.MessageProcessor = MessageProcessor;
__decorate([
    (0, bullmq_1.OnWorkerEvent)('completed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bullmq_2.Job]),
    __metadata("design:returntype", void 0)
], MessageProcessor.prototype, "onCompleted", null);
__decorate([
    (0, bullmq_1.OnWorkerEvent)('failed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bullmq_2.Job, Error]),
    __metadata("design:returntype", Promise)
], MessageProcessor.prototype, "onFailed", null);
exports.MessageProcessor = MessageProcessor = __decorate([
    (0, common_1.Injectable)(),
    (0, bullmq_1.Processor)('message'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        queue_service_1.QueueService])
], MessageProcessor);
//# sourceMappingURL=message.processor.js.map