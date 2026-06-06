import type { Socket } from 'socket.io';
import { logger } from '../utils/logger.js';

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, TokenBucket>();
const RATE = 20;       // max events per window
const WINDOW_MS = 60_000; // 1 minute

export function socketRateLimit(socket: Socket): boolean {
  const key = socket.id;
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket) {
    bucket = { tokens: RATE, lastRefill: now };
    buckets.set(key, bucket);
  }

  const elapsed = now - bucket.lastRefill;
  if (elapsed >= WINDOW_MS) {
    bucket.tokens = RATE;
    bucket.lastRefill = now;
  }

  if (bucket.tokens <= 0) {
    logger.warn(`Socket rate limit exceeded for socket ${socket.id}`);
    return false;
  }

  bucket.tokens -= 1;
  return true;
}

export function cleanupSocketBucket(socketId: string) {
  buckets.delete(socketId);
}
