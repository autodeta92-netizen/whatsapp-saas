"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscribeDtoSchema = exports.CreateCampaignDtoSchema = exports.SendMessageDtoSchema = exports.AddWhatsAppKeyDtoSchema = exports.LoginDtoSchema = exports.RegisterDtoSchema = void 0;
exports.validateSchema = validateSchema;
const zod_1 = require("zod");
const exceptions_1 = require("../exceptions");
exports.RegisterDtoSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    organizationName: zod_1.z.string().min(1, 'Organization name is required'),
});
exports.LoginDtoSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.AddWhatsAppKeyDtoSchema = zod_1.z.object({
    appName: zod_1.z.string().min(1, 'App name is required'),
    apiKey: zod_1.z.string().min(1, 'API key is required'),
    appId: zod_1.z.string().min(1, 'App ID is required'),
});
exports.SendMessageDtoSchema = zod_1.z.object({
    to: zod_1.z.string().regex(/^\+?\d{10,15}$/, 'Invalid phone number format'),
    message: zod_1.z.string().min(1, 'Message is required').max(4096, 'Message too long'),
});
exports.CreateCampaignDtoSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Campaign name is required'),
    template: zod_1.z.string().min(1, 'Template is required'),
    type: zod_1.z.enum(['instant', 'scheduled', 'recurring']),
    scheduledAt: zod_1.z.coerce.date().optional(),
    contactIds: zod_1.z.array(zod_1.z.number().int().positive()).optional(),
});
exports.SubscribeDtoSchema = zod_1.z.object({
    planId: zod_1.z.string().min(1, 'Plan ID is required'),
});
function validateSchema(schema, data) {
    try {
        return schema.parse(data);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            const messages = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
            throw new exceptions_1.BadRequestException(messages, 'VALIDATION_ERROR');
        }
        throw error;
    }
}
//# sourceMappingURL=validation.schema.js.map