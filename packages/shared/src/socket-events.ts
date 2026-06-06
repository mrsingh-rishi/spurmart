import type { MessageDTO } from './types.js';

// ─── Client → Server ─────────────────────────────────────────────────────────

export interface ChatSendPayload {
  sessionId?: string;
  clientMessageId: string;
  message: string;
}

export interface ChatResetPayload {
  sessionId: string;
}

// ─── Server → Client ─────────────────────────────────────────────────────────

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

// ─── Typed event maps (for Socket.IO generic typing) ─────────────────────────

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
