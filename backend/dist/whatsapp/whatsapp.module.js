"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappModule = void 0;
const common_1 = require("@nestjs/common");
const whatsapp_service_1 = require("./whatsapp.service");
const whatsapp_controller_1 = require("./whatsapp.controller");
const prisma_service_1 = require("../prisma/prisma.service");
const queue_module_1 = require("../queue/queue.module");
const inbox_module_1 = require("../inbox/inbox.module");
const common_module_1 = require("../common/common.module");
const webhook_service_1 = require("./webhook.service");
const idempotency_service_1 = require("./idempotency.service");
let WhatsappModule = class WhatsappModule {
};
exports.WhatsappModule = WhatsappModule;
exports.WhatsappModule = WhatsappModule = __decorate([
    (0, common_1.Module)({
        imports: [queue_module_1.QueueModule, inbox_module_1.InboxModule, common_module_1.CommonModule],
        providers: [whatsapp_service_1.WhatsappService, prisma_service_1.PrismaService, webhook_service_1.WebhookService, idempotency_service_1.IdempotencyService],
        controllers: [whatsapp_controller_1.WhatsappController],
        exports: [whatsapp_service_1.WhatsappService, webhook_service_1.WebhookService, idempotency_service_1.IdempotencyService],
    })
], WhatsappModule);
//# sourceMappingURL=whatsapp.module.js.map