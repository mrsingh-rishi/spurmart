import {
  createConversation,
  findConversationById,
  deleteConversation,
  setConversationVisitorId,
  getMessagesByConversationId,
} from '../repositories/conversation.repository.js';
import { summarizeAndSaveMemory } from './visitor.service.js';
import { NotFoundError } from '../utils/errors.js';
import type { Conversation } from '@spurmart/database';
import type { MessageDTO } from '@spurmart/shared';

export async function getOrCreateConversation(
  sessionId?: string,
  visitorId?: string,
): Promise<Conversation> {
  if (!sessionId) {
    const conv = await createConversation();
    if (visitorId) {
      await setConversationVisitorId(conv.id, visitorId);
    }
    return { ...conv, visitorId: visitorId ?? null };
  }

  const existing = await findConversationById(sessionId);
  if (!existing) {
    throw new NotFoundError(`Session ${sessionId} not found`);
  }

  // Attach visitorId if it wasn't set yet (e.g. first message after page reload)
  if (visitorId && !existing.visitorId) {
    await setConversationVisitorId(existing.id, visitorId);
  }

  return existing;
}

export async function resetConversation(sessionId: string, visitorId?: string): Promise<void> {
  const existing = await findConversationById(sessionId);
  if (!existing) {
    throw new NotFoundError(`Session ${sessionId} not found`);
  }

  const resolvedVisitorId = visitorId ?? existing.visitorId ?? undefined;
  if (resolvedVisitorId) {
    const messages = await getMessagesByConversationId(sessionId);
    if (messages.length > 0) {
      const dtos: MessageDTO[] = messages.map((m) => ({
        id: m.id,
        sender: m.sender as 'user' | 'ai',
        text: m.text,
        status: m.status as 'streaming' | 'complete' | 'failed',
        createdAt: m.createdAt.toISOString(),
      }));
      // Fire-and-forget: don't block reset on summarization
      summarizeAndSaveMemory(resolvedVisitorId, dtos).catch(() => {});
    }
  }

  await deleteConversation(sessionId);
}

export async function createNewConversation(): Promise<Conversation> {
  return createConversation();
}
