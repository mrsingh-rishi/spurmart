import { getOrCreateConversation } from './conversation.service.js';
import {
  saveUserMessage,
  createStreamingAiMessage,
  finalizeAiMessage,
  markMessageFailed,
  getRecentHistory,
} from './message.service.js';
import { getStoreKnowledge } from './knowledge.service.js';
import { getVisitorMemory } from './visitor.service.js';
import { buildSystemPrompt, buildMessages } from './prompt.service.js';
import { getLLMProvider } from './llm.service.js';
import type { MessageDTO } from '@spurmart/shared';
import { logger } from '../utils/logger.js';
import { FRIENDLY_ERROR_MESSAGE } from '../utils/errors.js';

export interface ChatSendResult {
  sessionId: string;
  userMessage: MessageDTO;
  aiMessageId: string;
}

export async function handleChatSend(input: {
  sessionId?: string;
  clientMessageId: string;
  message: string;
  visitorId?: string;
  onToken: (sessionId: string, messageId: string, delta: string) => void;
  onDone: (sessionId: string, message: MessageDTO) => void;
  onError: (sessionId: string | undefined, message: string) => void;
}): Promise<{ sessionId: string; userMessage: MessageDTO } | null> {
  let sessionId: string | undefined = input.sessionId;
  let aiMessageId: string | undefined;

  try {
    const conversation = await getOrCreateConversation(sessionId, input.visitorId);
    sessionId = conversation.id;

    const userMessage = await saveUserMessage(
      conversation.id,
      input.message,
      input.clientMessageId,
    );

    const aiMsg = await createStreamingAiMessage(conversation.id);
    aiMessageId = aiMsg.id;

    const [knowledge, history, visitorMemory] = await Promise.all([
      getStoreKnowledge(),
      getRecentHistory(conversation.id, 10),
      input.visitorId ? getVisitorMemory(input.visitorId) : Promise.resolve(null),
    ]);

    const historyWithoutCurrentUser = history.filter((m) => m.id !== userMessage.id);

    const systemPrompt = buildSystemPrompt(knowledge, visitorMemory);
    const messages = buildMessages(systemPrompt, historyWithoutCurrentUser, input.message);

    const provider = getLLMProvider();
    let fullText = '';

    for await (const delta of provider.streamReply({ messages })) {
      fullText += delta;
      input.onToken(sessionId, aiMessageId, delta);
    }

    const finalMessage = await finalizeAiMessage(aiMessageId, fullText);
    input.onDone(sessionId, finalMessage);

    return { sessionId, userMessage };
  } catch (err) {
    logger.error('handleChatSend error', err);
    if (aiMessageId) {
      await markMessageFailed(aiMessageId).catch(() => {});
    }
    input.onError(sessionId, FRIENDLY_ERROR_MESSAGE);
    return null;
  }
}

export async function handleRestChatSend(input: {
  sessionId?: string;
  message: string;
  visitorId?: string;
}): Promise<{ reply: string; sessionId: string }> {
  const conversation = await getOrCreateConversation(input.sessionId, input.visitorId);
  const sessionId = conversation.id;

  await saveUserMessage(conversation.id, input.message);

  const [knowledge, history, visitorMemory] = await Promise.all([
    getStoreKnowledge(),
    getRecentHistory(conversation.id, 10),
    input.visitorId ? getVisitorMemory(input.visitorId) : Promise.resolve(null),
  ]);

  const systemPrompt = buildSystemPrompt(knowledge, visitorMemory);
  const messages = buildMessages(systemPrompt, history, input.message);
  const provider = getLLMProvider();

  const reply = await provider.generateReply({ messages });

  await createStreamingAiMessage(conversation.id).then((msg) =>
    finalizeAiMessage(msg.id, reply),
  );

  return { reply, sessionId };
}
