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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let QueueService = class QueueService {
    constructor(messageQueue, contactQueue, deadLetterQueue) {
        this.messageQueue = messageQueue;
        this.contactQueue = contactQueue;
        this.deadLetterQueue = deadLetterQueue;
    }
    async addMessageJob(data, options) {
        const messageJobId = data?.messageId ? `message-${data.messageId}` : undefined;
        return this.messageQueue.add('send-message', data, {
            delay: 1000,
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
    async addContactJob(data) {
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
    async addDeadLetterJob(data, options) {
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
};
exports.QueueService = QueueService;
exports.QueueService = QueueService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)('message')),
    __param(1, (0, bullmq_1.InjectQueue)('contact')),
    __param(2, (0, bullmq_1.InjectQueue)('dead-letter')),
    __metadata("design:paramtypes", [bullmq_2.Queue,
        bullmq_2.Queue,
        bullmq_2.Queue])
], QueueService);
//# sourceMappingURL=queue.service.js.map