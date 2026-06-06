import {
  createConversation,
  findConversationById,
  deleteConversation,
} from '../repositories/conversation.repository.js';
import { NotFoundError } from '../utils/errors.js';
import type { Conversation } from '@spurmart/database';

export async function getOrCreateConversation(sessionId?: string): Promise<Conversation> {
  if (!sessionId) {
    return createConversation();
  }

  const existing = await findConversationById(sessionId);
  if (!existing) {
    throw new NotFoundError(`Session ${sessionId} not found`);
  }
  return existing;
}

export async function resetConversation(sessionId: string): Promise<void> {
  const existing = await findConversationById(sessionId);
  if (!existing) {
    throw new NotFoundError(`Session ${sessionId} not found`);
  }
  await deleteConversation(sessionId);
}

export async function createNewConversation(): Promise<Conversation> {
  return createConversation();
}
