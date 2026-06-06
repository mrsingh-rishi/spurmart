import { findVisitorMemory, upsertVisitorMemory } from '../repositories/visitor.repository.js';
import { getLLMProvider } from './llm.service.js';
import { logger } from '../utils/logger.js';
import type { MessageDTO } from '@spurmart/shared';

export async function getVisitorMemory(visitorId: string): Promise<string | null> {
  try {
    const record = await findVisitorMemory(visitorId);
    return record?.summary ?? null;
  } catch (err) {
    logger.error('getVisitorMemory error', err);
    return null;
  }
}

export async function summarizeAndSaveMemory(
  visitorId: string,
  messages: MessageDTO[],
): Promise<void> {
  if (messages.length === 0) return;

  try {
    const existingSummary = await getVisitorMemory(visitorId);

    const conversationText = messages
      .map((m) => `${m.sender === 'user' ? 'Customer' : 'Sage'}: ${m.text}`)
      .join('\n');

    const systemContent = existingSummary
      ? `You are a customer support memory system. Given the prior customer summary and a new conversation, produce an updated summary in 2–3 sentences capturing the customer's issues, preferences, and any resolutions. Be factual and concise.\n\nPrior summary:\n${existingSummary}`
      : `You are a customer support memory system. Summarize the following customer support conversation in 2–3 sentences, capturing the customer's main issues, preferences, and any resolutions. Be factual and concise.`;

    const newSummary = await getLLMProvider().generateReply({
      messages: [
        { role: 'system', content: systemContent },
        { role: 'user', content: conversationText },
      ],
    });

    await upsertVisitorMemory(visitorId, newSummary);
    logger.info(`Visitor memory updated for ${visitorId}`);
  } catch (err) {
    logger.error('summarizeAndSaveMemory error', err);
    // Non-fatal: memory save failure should not break the reset flow
  }
}
