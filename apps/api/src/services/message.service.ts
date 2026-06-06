import {
  createMessage,
  getMessagesByConversation,
  getAllMessagesByConversation,
  findByClientMessageId,
  updateMessageStatus,
} from '../repositories/message.repository.js';
import type { MessageDTO } from '@spurmart/shared';
import type { Message } from '@spurmart/database';

function toDTO(msg: Message): MessageDTO {
  return {
    id: msg.id,
    sender: msg.sender === 'user' ? 'user' : 'ai',
    text: msg.text,
    createdAt: msg.createdAt.toISOString(),
  };
}

export async function saveUserMessage(
  conversationId: string,
  text: string,
  clientMessageId?: string,
): Promise<MessageDTO> {
  // Idempotency: if we've already stored this clientMessageId, return it
  if (clientMessageId) {
    const existing = await findByClientMessageId(clientMessageId);
    if (existing) return toDTO(existing);
  }

  const msg = await createMessage({
    conversationId,
    sender: 'user',
    text,
    status: 'complete',
    clientMessageId,
  });
  return toDTO(msg);
}

export async function createStreamingAiMessage(conversationId: string): Promise<Message> {
  return createMessage({
    conversationId,
    sender: 'ai',
    text: '',
    status: 'streaming',
  });
}

export async function finalizeAiMessage(
  messageId: string,
  text: string,
): Promise<MessageDTO> {
  const msg = await updateMessageStatus(messageId, 'complete', text);
  return toDTO(msg);
}

export async function markMessageFailed(messageId: string): Promise<void> {
  await updateMessageStatus(messageId, 'failed');
}

export async function getRecentHistory(
  conversationId: string,
  limit = 10,
): Promise<MessageDTO[]> {
  const msgs = await getMessagesByConversation(conversationId, limit);
  return msgs.map(toDTO);
}

export async function getAllMessages(conversationId: string): Promise<MessageDTO[]> {
  const msgs = await getAllMessagesByConversation(conversationId);
  return msgs.map(toDTO);
}
