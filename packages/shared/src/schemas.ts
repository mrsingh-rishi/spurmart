import { z } from 'zod';

export const SendMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
  sessionId: z.string().uuid('Invalid session ID').optional(),
  clientMessageId: z.string().uuid('Invalid client message ID'),
});

export const RestSendSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
  sessionId: z.string().uuid('Invalid session ID').optional(),
});

export const SessionIdParamSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
});

export const ResetSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
});

export type SendMessageInput = z.infer<typeof SendMessageSchema>;
export type RestSendInput = z.infer<typeof RestSendSchema>;
