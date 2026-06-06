import type { MessageDTO, ConversationDTO, RestSendResponse } from '@spurmart/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function fetchMessages(sessionId: string): Promise<MessageDTO[]> {
  const res = await fetch(`${API_URL}/chat/${sessionId}/messages`);
  if (!res.ok) return [];
  const data: ConversationDTO = await res.json();
  return data.messages;
}

export async function createSession(): Promise<string> {
  const res = await fetch(`${API_URL}/chat/session`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to create session');
  const data: { sessionId: string } = await res.json();
  return data.sessionId;
}

export async function deleteSession(sessionId: string): Promise<void> {
  await fetch(`${API_URL}/chat/${sessionId}`, { method: 'DELETE' });
}

export async function sendMessageRest(
  message: string,
  sessionId?: string,
): Promise<RestSendResponse> {
  const res = await fetch(`${API_URL}/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
}
