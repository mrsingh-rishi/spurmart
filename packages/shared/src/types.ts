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
