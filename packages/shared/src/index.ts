import { z } from 'zod';

// ─── Shared DTOs ─────────────────────────────────────────────────────────────

export type MessageSender = 'user' | 'ai';
export type MessageStatus = 'streaming' | 'complete' | 'failed';

export interface MessageDTO {
  id: string;
  sender: MessageSender;
  text: string;
  createdAt: string;
}

export interface ConversationDTO {
  sessionId: string;
  messages: MessageDTO[];
}

export interface HealthResponse {
  ok: boolean;
}

export interface RestSendResponse {
  reply: string;
  sessionId: string;
}

// ─── Socket Events ───────────────────────────────────────────────────────────

export interface ChatSendPayload {
  sessionId?: string;
  clientMessageId: string;
  message: string;
  visitorId?: string;
}

export interface ChatResetPayload {
  sessionId: string;
  visitorId?: string;
}

export interface ChatAckPayload {
  sessionId: string;
  userMessage: MessageDTO;
}

export interface ChatTokenPayload {
  sessionId: string;
  messageId: string;
  delta: string;
}

export interface ChatDonePayload {
  sessionId: string;
  message: MessageDTO;
}

export interface ChatErrorPayload {
  sessionId?: string;
  message: string;
}

export interface ChatResetDonePayload {
  sessionId: string;
}

export interface ServerToClientEvents {
  'chat:ack': (payload: ChatAckPayload) => void;
  'chat:token': (payload: ChatTokenPayload) => void;
  'chat:done': (payload: ChatDonePayload) => void;
  'chat:error': (payload: ChatErrorPayload) => void;
  'chat:reset:done': (payload: ChatResetDonePayload) => void;
}

export interface ClientToServerEvents {
  'chat:send': (payload: ChatSendPayload) => void;
  'chat:reset': (payload: ChatResetPayload) => void;
}

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

export const SendMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
  sessionId: z.string().uuid('Invalid session ID').optional(),
  clientMessageId: z.string().uuid('Invalid client message ID'),
  visitorId: z.string().optional(),
});

export const RestSendSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
  sessionId: z.string().uuid('Invalid session ID').optional(),
  visitorId: z.string().optional(),
});

export const SessionIdParamSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
});

export const ResetSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
  visitorId: z.string().optional(),
});

export type SendMessageInput = z.infer<typeof SendMessageSchema>;
export type RestSendInput = z.infer<typeof RestSendSchema>;
