import { getAllFAQs } from '../repositories/faq.repository.js';

interface CacheEntry {
  data: string;
  expiresAt: number;
}

let cache: CacheEntry | null = null;
const TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function getStoreKnowledge(): Promise<string> {
  const now = Date.now();
  if (cache && cache.expiresAt > now) {
    return cache.data;
  }

  const faqs = await getAllFAQs();
  const lines = faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
  const data = `STORE POLICIES (source of truth):\n\n${lines}`;

  cache = { data, expiresAt: now + TTL_MS };
  return data;
}
