'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { deleteSession } from '@/lib/api';
import { useChatSession } from './useChatSession';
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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const streamingIdRef = useRef<string | null>(null);
  const connectedRef = useRef(false);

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

  // Socket event wiring
  useEffect(() => {
    if (loading) return;

    const socket = getSocket(sessionId ?? undefined);
    connectedRef.current = true;

    socket.on('chat:ack', (payload) => {
      persistSession(payload.sessionId);
      const { userMessage } = payload;
      setMessages((prev) => {
        const hasOptimistic = prev.some((m) => m.id === `optimistic-${userMessage.id}` || m.id === userMessage.id);
        if (hasOptimistic) {
          return prev.map((m) =>
            m.id === `optimistic-${userMessage.id}` ? { ...m, id: userMessage.id } : m,
          );
        }
        return prev;
      });
    });

    socket.on('chat:token', (payload) => {
      const { messageId, delta } = payload;
      streamingIdRef.current = messageId;
      setMessages((prev) => {
        const existing = prev.find((m) => m.id === messageId);
        if (existing) {
          return prev.map((m) =>
            m.id === messageId ? { ...m, text: m.text + delta } : m,
          );
        }
        // Create new streaming message
        const newMsg: ChatMessage = {
          id: messageId,
          sender: 'ai',
          text: delta,
          createdAt: new Date().toISOString(),
          streaming: true,
        };
        return [...prev, newMsg];
      });
    });

    socket.on('chat:done', (payload) => {
      const { message } = payload;
      streamingIdRef.current = null;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === message.id ? { ...m, text: message.text, streaming: false } : m,
        ),
      );
      setPending(false);
    });

    socket.on('chat:error', (payload) => {
      setError(payload.message);
      setPending(false);
      streamingIdRef.current = null;
    });

    socket.on('chat:reset:done', () => {
      setMessages([]);
      setPending(false);
      setError(null);
    });

    return () => {
      socket.off('chat:ack');
      socket.off('chat:token');
      socket.off('chat:done');
      socket.off('chat:error');
      socket.off('chat:reset:done');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, sessionId]);

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || pending) return;

      setError(null);
      setInput('');
      setPending(true);

      const clientMessageId = uuidv4();
      const optimisticId = `optimistic-${clientMessageId}`;

      const optimistic: ChatMessage = {
        id: optimisticId,
        sender: 'user',
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);

      const socket = getSocket(sessionId ?? undefined);
      socket.emit('chat:send', {
        sessionId: sessionId ?? undefined,
        clientMessageId,
        message: trimmed,
      });
    },
    [pending, sessionId],
  );

  const reset = useCallback(async () => {
    if (sessionId) {
      const socket = getSocket(sessionId);
      socket.emit('chat:reset', { sessionId });
      await deleteSession(sessionId).catch(() => {});
      clearSession();
    } else {
      setMessages([]);
      setError(null);
    }
    setPending(false);
  }, [sessionId, clearSession]);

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
