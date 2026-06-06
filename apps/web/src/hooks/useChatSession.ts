'use client';

import { useState, useEffect } from 'react';
import { SESSION_STORAGE_KEY } from '@/lib/constants';
import { fetchMessages } from '@/lib/api';
import type { MessageDTO } from '@spurmart/shared';

export function useChatSession() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [initialMessages, setInitialMessages] = useState<MessageDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (stored) {
      setSessionId(stored);
      fetchMessages(stored)
        .then((msgs) => setInitialMessages(msgs))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  function persistSession(id: string) {
    setSessionId(id);
    localStorage.setItem(SESSION_STORAGE_KEY, id);
  }

  function clearSession() {
    setSessionId(null);
    setInitialMessages([]);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  return { sessionId, initialMessages, loading, persistSession, clearSession };
}
