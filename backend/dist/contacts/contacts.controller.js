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
exports.ContactsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const contacts_service_1 = require("./contacts.service");
const response_1 = require("../common/response");
const rate_limit_service_1 = require("../common/rate-limit/rate-limit.service");
const exceptions_1 = require("../common/exceptions");
const MAX_CSV_SIZE_BYTES = Number(process.env.MAX_CSV_SIZE_BYTES || 2 * 1024 * 1024);
let ContactsController = class ContactsController {
    constructor(contactsService, rateLimitService) {
        this.contactsService = contactsService;
        this.rateLimitService = rateLimitService;
    }
    async uploadContacts(req, file) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/contacts/upload');
        if (!file) {
            throw new exceptions_1.BadRequestException('No file provided');
        }
        const result = await this.contactsService.uploadContacts(req.user.orgId, file);
        return (0, response_1.createSuccessResponse)(result, 'Contacts uploaded successfully', 'CONTACTS_UPLOADED');
    }
    async getContacts(req) {
        this.rateLimitService.checkUserLimit(req.user.userId, '/contacts');
        const contacts = await this.contactsService.getContacts(req.user.orgId);
        return (0, response_1.createSuccessResponse)(contacts, 'Contacts retrieved', 'CONTACTS_FETCHED');
    }
};
exports.ContactsController = ContactsController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: {
            fileSize: MAX_CSV_SIZE_BYTES,
        },
        fileFilter: (req, file, cb) => {
            const isCsvByMime = file.mimetype === 'text/csv' ||
                file.mimetype === 'application/vnd.ms-excel' ||
                file.mimetype === 'text/plain';
            const isCsvByExtension = file.originalname.toLowerCase().endsWith('.csv');
            if (!isCsvByMime || !isCsvByExtension) {
                cb(new exceptions_1.BadRequestException('Only CSV files are allowed'), false);
                return;
            }
            cb(null, true);
        },
    })),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "uploadContacts", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "getContacts", null);
exports.ContactsController = ContactsController = __decorate([
    (0, common_1.Controller)('contacts'),
    __metadata("design:paramtypes", [contacts_service_1.ContactsService,
        rate_limit_service_1.RateLimitService])
], ContactsController);
//# sourceMappingURL=contacts.controller.js.map