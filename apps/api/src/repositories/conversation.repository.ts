import { prisma } from '@spurmart/database';
import type { Conversation, Message } from '@spurmart/database';

export async function createConversation(): Promise<Conversation> {
  return prisma.conversation.create({ data: {} });
}

export async function findConversationById(id: string): Promise<Conversation | null> {
  return prisma.conversation.findUnique({ where: { id } });
}

export async function deleteConversation(id: string): Promise<void> {
  await prisma.conversation.delete({ where: { id } });
}

export async function setConversationVisitorId(id: string, visitorId: string): Promise<void> {
  await prisma.conversation.update({ where: { id }, data: { visitorId } });
}

export async function getMessagesByConversationId(conversationId: string): Promise<Message[]> {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
  });
}
