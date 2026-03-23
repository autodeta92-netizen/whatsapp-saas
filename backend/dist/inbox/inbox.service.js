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
exports.InboxService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InboxService = class InboxService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async saveIncomingMessage(orgId, from, message) {
        let contact = await this.prisma.contact.findFirst({
            where: { phone: from, organizationId: orgId },
        });
        if (!contact) {
            contact = await this.prisma.contact.create({
                data: {
                    phone: from,
                    organizationId: orgId,
                },
            });
        }
        return this.prisma.message.create({
            data: {
                content: message,
                direction: 'inbound',
                contactId: contact.id,
                organizationId: orgId,
            },
            include: { contact: true },
        });
    }
    async getMessages(orgId) {
        return this.prisma.message.findMany({
            where: { organizationId: orgId },
            include: { contact: true },
            orderBy: { createdAt: 'asc' },
        });
    }
};
exports.InboxService = InboxService;
exports.InboxService = InboxService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InboxService);
//# sourceMappingURL=inbox.service.js.map