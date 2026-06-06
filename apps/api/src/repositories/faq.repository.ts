import { prisma } from '@spurmart/database';
import type { FAQ } from '@spurmart/database';

export async function getAllFAQs(): Promise<FAQ[]> {
  return prisma.fAQ.findMany({ orderBy: { createdAt: 'asc' } });
}
