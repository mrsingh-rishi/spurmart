'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { deleteSession, sendMessageRest } from '@/lib/api';
import { useChatSession } from './useChatSession';
import { useVisitorId } from './useVisitorId';
import type { MessageDTO } from '@spurmart/shared';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  createdAt: string;
  streaming?: boolean;
}

export function useChatSocket() {
  const { sessionId, initialMessages, loading, persistSession, clearSession } = useChatSession();
  const visitorId = useVisitorId();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState('');

  // Load initial messages from history
  useEffect(() => {
    if (!loading && initialMessages.length > 0) {
      setMessages(
        initialMessages.map((m) => ({
          id: m.id,
          sender: m.sender,
          text: m.text,
          createdAt: m.createdAt,
        })),
      );
    }
  }, [loading, initialMessages]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || pending) return;

      setError(null);
      setInput('');
      setPending(true);

      const userMessage: ChatMessage = {
        id: `user-${uuidv4()}`,
        sender: 'user',
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const result = await sendMessageRest(trimmed, sessionId ?? undefined, visitorId ?? undefined);
        if (!sessionId) {
          persistSession(result.sessionId);
        }

        const aiMessage: ChatMessage = {
          id: `ai-${uuidv4()}`,
          sender: 'ai',
          text: result.reply,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } catch (err) {
        setError("Sorry, I'm having trouble responding right now. Please try again in a moment.");
      } finally {
        setPending(false);
      }
    },
    [pending, sessionId, persistSession],
  );

  const reset = useCallback(async () => {
    if (sessionId) {
      await deleteSession(sessionId, visitorId ?? undefined).catch(() => {});
      clearSession();
    } else {
      setMessages([]);
      setError(null);
    }
    setPending(false);
  }, [sessionId, visitorId, clearSession]);

  return {
    messages,
    pending,
    error,
    input,
    setInput,
    send,
    reset,
    loading,
  };
}
