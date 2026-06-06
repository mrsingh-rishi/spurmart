import { prisma } from '@spurmart/database';
import type { VisitorMemory } from '@spurmart/database';

export async function findVisitorMemory(visitorId: string): Promise<VisitorMemory | null> {
  return prisma.visitorMemory.findUnique({ where: { visitorId } });
}

export async function upsertVisitorMemory(visitorId: string, summary: string): Promise<void> {
  await prisma.visitorMemory.upsert({
    where: { visitorId },
    update: { summary },
    create: { visitorId, summary },
  });
}
