import { prisma } from '@spurmart/database';
import type { Message } from '@spurmart/database';
import type { MessageSender as PrismaSender, MessageStatus as PrismaStatus } from '@spurmart/database';

export async function createMessage(data: {
  conversationId: string;
  sender: PrismaSender;
  text: string;
  status?: PrismaStatus;
  clientMessageId?: string;
}): Promise<Message> {
  return prisma.message.create({ data });
}

export async function updateMessageStatus(
  id: string,
  status: PrismaStatus,
  text?: string,
): Promise<Message> {
  return prisma.message.update({
    where: { id },
    data: { status, ...(text !== undefined ? { text } : {}) },
  });
}

export async function getMessagesByConversation(
  conversationId: string,
  limit = 10,
): Promise<Message[]> {
  const msgs = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    take: -limit,
  });
  return msgs;
}

export async function findByClientMessageId(
  clientMessageId: string,
): Promise<Message | null> {
  return prisma.message.findUnique({ where: { clientMessageId } });
}

export async function getAllMessagesByConversation(
  conversationId: string,
): Promise<Message[]> {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
  });
}
