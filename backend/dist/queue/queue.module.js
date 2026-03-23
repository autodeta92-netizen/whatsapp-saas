"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const queue_service_1 = require("./queue.service");
const message_processor_1 = require("./message.processor");
const contact_processor_1 = require("./contact.processor");
const prisma_service_1 = require("../prisma/prisma.service");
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
let QueueModule = class QueueModule {
};
exports.QueueModule = QueueModule;
exports.QueueModule = QueueModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.forRoot({
                connection: getRedisConnectionConfig(),
            }),
            bullmq_1.BullModule.registerQueue({
                name: 'message',
            }),
            bullmq_1.BullModule.registerQueue({
                name: 'contact',
            }),
            bullmq_1.BullModule.registerQueue({
                name: 'dead-letter',
            }),
        ],
        providers: [queue_service_1.QueueService, message_processor_1.MessageProcessor, contact_processor_1.ContactProcessor, prisma_service_1.PrismaService],
        exports: [queue_service_1.QueueService],
    })
], QueueModule);
//# sourceMappingURL=queue.module.js.map