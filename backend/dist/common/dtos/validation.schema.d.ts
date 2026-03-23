import { z } from 'zod';
export declare const RegisterDtoSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    organizationName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
    organizationName?: string;
}, {
    email?: string;
    password?: string;
    organizationName?: string;
}>;
export declare const LoginDtoSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
}, {
    email?: string;
    password?: string;
}>;
export type RegisterDto = z.infer<typeof RegisterDtoSchema>;
export type LoginDto = z.infer<typeof LoginDtoSchema>;
export declare const AddWhatsAppKeyDtoSchema: z.ZodObject<{
    appName: z.ZodString;
    apiKey: z.ZodString;
    appId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    appName?: string;
    apiKey?: string;
    appId?: string;
}, {
    appName?: string;
    apiKey?: string;
    appId?: string;
}>;
export declare const SendMessageDtoSchema: z.ZodObject<{
    to: z.ZodString;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message?: string;
    to?: string;
}, {
    message?: string;
    to?: string;
}>;
export type AddWhatsAppKeyDto = z.infer<typeof AddWhatsAppKeyDtoSchema>;
export type SendMessageDto = z.infer<typeof SendMessageDtoSchema>;
export declare const CreateCampaignDtoSchema: z.ZodObject<{
    name: z.ZodString;
    template: z.ZodString;
    type: z.ZodEnum<["instant", "scheduled", "recurring"]>;
    scheduledAt: z.ZodOptional<z.ZodDate>;
    contactIds: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    type?: "instant" | "scheduled" | "recurring";
    template?: string;
    scheduledAt?: Date;
    contactIds?: number[];
}, {
    name?: string;
    type?: "instant" | "scheduled" | "recurring";
    template?: string;
    scheduledAt?: Date;
    contactIds?: number[];
}>;
export type CreateCampaignDto = z.infer<typeof CreateCampaignDtoSchema>;
export declare const SubscribeDtoSchema: z.ZodObject<{
    planId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    planId?: string;
}, {
    planId?: string;
}>;
export type SubscribeDto = z.infer<typeof SubscribeDtoSchema>;
export declare function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): T;
