import type { MessageDTO } from '@spurmart/shared';

const SYSTEM_PROMPT = `You are Sage, SpurMart's AI customer support agent.
Use the provided store policies to answer questions accurately.
For topics not covered by the policies, use your general knowledge about e-commerce and online shopping to give helpful, practical answers.
Be clear, concise, and warm.
Do not invent store-specific policies you are not sure about.
If you genuinely don't know something specific to this store, say so and suggest contacting support@spurmart.example (Mon–Sat, 10 AM–7 PM IST).
Keep replies under 100 words unless the user asks for more detail.
Do not use emojis.
Use plain prose. Lead with a direct one-line answer, then list relevant policy points as bullet points (using "- ") if applicable.`;

export function buildSystemPrompt(knowledge: string, visitorMemory?: string | null): string {
  let prompt = `${SYSTEM_PROMPT}\n\n${knowledge}`;
  if (visitorMemory) {
    prompt += `\n\nContext from this customer's previous sessions:\n${visitorMemory}`;
  }
  return prompt;
}

export function buildMessages(
  systemPrompt: string,
  history: MessageDTO[],
  userMessage: string,
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
  ];

  for (const msg of history.slice(-10)) {
    messages.push({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text,
    });
  }

  messages.push({ role: 'user', content: userMessage });
  return messages;
}
