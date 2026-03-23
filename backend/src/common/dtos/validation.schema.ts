import { z } from 'zod';
import { BadRequestException } from '../exceptions';

// Auth DTOs
export const RegisterDtoSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  organizationName: z.string().min(1, 'Organization name is required'),
});

export const LoginDtoSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterDto = z.infer<typeof RegisterDtoSchema>;
export type LoginDto = z.infer<typeof LoginDtoSchema>;

// WhatsApp DTOs
export const AddWhatsAppKeyDtoSchema = z.object({
  appName: z.string().min(1, 'App name is required'),
  apiKey: z.string().min(1, 'API key is required'),
  appId: z.string().min(1, 'App ID is required'),
});

export const SendMessageDtoSchema = z.object({
  to: z.string().regex(/^\+?\d{10,15}$/, 'Invalid phone number format'),
  message: z.string().min(1, 'Message is required').max(4096, 'Message too long'),
});

export type AddWhatsAppKeyDto = z.infer<typeof AddWhatsAppKeyDtoSchema>;
export type SendMessageDto = z.infer<typeof SendMessageDtoSchema>;

// Campaign DTOs
export const CreateCampaignDtoSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  template: z.string().min(1, 'Template is required'),
  type: z.enum(['instant', 'scheduled', 'recurring']),
  scheduledAt: z.coerce.date().optional(),
  contactIds: z.array(z.number().int().positive()).optional(),
});

export type CreateCampaignDto = z.infer<typeof CreateCampaignDtoSchema>;

// Billing DTOs
export const SubscribeDtoSchema = z.object({
  planId: z.string().min(1, 'Plan ID is required'),
});

export type SubscribeDto = z.infer<typeof SubscribeDtoSchema>;

// Validation helper
export function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new BadRequestException(messages, 'VALIDATION_ERROR');
    }
    throw error;
  }
}