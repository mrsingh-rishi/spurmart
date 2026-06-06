import type { MessageDTO } from '@spurmart/shared';

const SYSTEM_PROMPT = `You are Sage, SpurMart's AI customer support agent.
Answer customer questions using ONLY the provided store policies below.
Be clear, concise, and helpful.
Do not invent policies.
If the answer is not covered by the policies, say you are not fully sure and suggest contacting support@spurmart.example or contacting support during Monday to Saturday, 10 AM to 7 PM IST.
Keep replies under 90 words unless the user asks for more detail.
Do not use emojis.
Do not use hype or marketing language.
Use plain prose. Lead with a direct one-line answer, then list relevant policy points as bullet points (using "- ") if applicable.`;

export function buildSystemPrompt(knowledge: string): string {
  return `${SYSTEM_PROMPT}\n\n${knowledge}`;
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
