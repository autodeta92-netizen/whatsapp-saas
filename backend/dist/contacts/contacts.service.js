"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const queue_service_1 = require("../queue/queue.service");
const csv = __importStar(require("csv-parser"));
const stream_1 = require("stream");
const exceptions_1 = require("../common/exceptions");
let ContactsService = class ContactsService {
    constructor(prisma, queueService) {
        this.prisma = prisma;
        this.queueService = queueService;
    }
    async uploadContacts(orgId, file) {
        if (!file.buffer || file.buffer.length === 0) {
            throw new exceptions_1.BadRequestException('Uploaded CSV is empty');
        }
        if (file.buffer.includes(0)) {
            throw new exceptions_1.BadRequestException('Invalid file content: binary data detected');
        }
        const contacts = [];
        let hasPhoneHeader = false;
        const stream = stream_1.Readable.from(file.buffer);
        return new Promise((resolve, reject) => {
            stream
                .pipe(csv.default())
                .on('headers', (headers) => {
                hasPhoneHeader = headers.some((header) => header.trim().toLowerCase() === 'phone');
            })
                .on('data', (data) => {
                const phone = this.normalizePhone(data.phone);
                if (!phone) {
                    return;
                }
                contacts.push({
                    name: data.name?.trim() || undefined,
                    phone,
                    email: data.email?.trim() || undefined,
                    organizationId: orgId,
                });
            })
                .on('end', async () => {
                try {
                    if (!hasPhoneHeader) {
                        throw new exceptions_1.BadRequestException('CSV must include a phone column');
                    }
                    if (contacts.length === 0) {
                        throw new exceptions_1.BadRequestException('No valid contacts found in CSV');
                    }
                    const uniqueContacts = contacts.filter((contact, index, self) => index === self.findIndex((candidate) => candidate.phone === contact.phone));
                    const existingContacts = await this.prisma.contact.findMany({
                        where: {
                            organizationId: orgId,
                            phone: { in: uniqueContacts.map((contact) => contact.phone) },
                        },
                        select: { phone: true },
                    });
                    const existingPhoneSet = new Set(existingContacts.map((contact) => contact.phone));
                    const queuedContacts = uniqueContacts.filter((contact) => !existingPhoneSet.has(contact.phone));
                    if (queuedContacts.length > 0) {
                        await this.queueService.addContactJob({ contacts: queuedContacts, orgId });
                    }
                    resolve({
                        queued: queuedContacts.length,
                        duplicates: uniqueContacts.length - queuedContacts.length,
                        processedRows: contacts.length,
                    });
                }
                catch (error) {
                    reject(error);
                }
            })
                .on('error', reject);
        });
    }
    async getContacts(orgId) {
        return this.prisma.contact.findMany({
            where: { organizationId: orgId },
            orderBy: { createdAt: 'desc' },
        });
    }
    normalizePhone(value) {
        const digits = (value || '').replace(/[^\d+]/g, '');
        const normalized = digits.startsWith('+') ? `+${digits.slice(1).replace(/\D/g, '')}` : digits.replace(/\D/g, '');
        return normalized.length >= 10 ? normalized : null;
    }
};
exports.ContactsService = ContactsService;
exports.ContactsService = ContactsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        queue_service_1.QueueService])
], ContactsService);
//# sourceMappingURL=contacts.service.js.map