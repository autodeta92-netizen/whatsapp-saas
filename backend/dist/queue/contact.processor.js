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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ContactProcessor = class ContactProcessor extends bullmq_1.WorkerHost {
    constructor(prisma) {
        super();
        this.prisma = prisma;
    }
    async process(job) {
        const { contacts, orgId } = job.data;
        for (const contact of contacts) {
            await this.prisma.contact.upsert({
                where: {
                    phone_organizationId: {
                        phone: contact.phone,
                        organizationId: orgId,
                    },
                },
                update: contact,
                create: contact,
            });
        }
        return { processed: contacts.length };
    }
};
exports.ContactProcessor = ContactProcessor;
exports.ContactProcessor = ContactProcessor = __decorate([
    (0, common_1.Injectable)(),
    (0, bullmq_1.Processor)('contact'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ContactProcessor);
//# sourceMappingURL=contact.processor.js.map