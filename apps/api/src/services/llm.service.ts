import OpenAI from 'openai';
import { env } from '../utils/env.js';
import { logger } from '../utils/logger.js';
import { LLMError } from '../utils/errors.js';

export interface GenerateReplyInput {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
}

export interface LLMProvider {
  generateReply(input: GenerateReplyInput): Promise<string>;
  streamReply(input: GenerateReplyInput): AsyncIterable<string>;
}

class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  private model: string;

  constructor() {
    if (!env.OPENAI_API_KEY) {
      logger.warn('OPENAI_API_KEY is not set — LLM calls will fail gracefully');
    }
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY ?? 'missing' });
    this.model = env.OPENAI_MODEL;
  }

  async generateReply(input: GenerateReplyInput): Promise<string> {
    if (!env.OPENAI_API_KEY) {
      throw new LLMError('OpenAI API key is not configured');
    }
    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: input.messages,
        max_tokens: 512,
        temperature: 0.3,
      });
      return response.choices[0]?.message?.content?.trim() ?? '';
    } catch (err) {
      logger.error('OpenAI generateReply error', err);
      throw new LLMError('Failed to get reply from AI provider');
    }
  }

  async *streamReply(input: GenerateReplyInput): AsyncIterable<string> {
    if (!env.OPENAI_API_KEY) {
      throw new LLMError('OpenAI API key is not configured');
    }
    try {
      const stream = await this.client.chat.completions.create({
        model: this.model,
        messages: input.messages,
        max_tokens: 512,
        temperature: 0.3,
        stream: true,
      });
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) yield delta;
      }
    } catch (err) {
      logger.error('OpenAI streamReply error', err);
      throw new LLMError('Failed to stream reply from AI provider');
    }
  }
}

let _provider: LLMProvider | null = null;

export function getLLMProvider(): LLMProvider {
  if (!_provider) {
    _provider = new OpenAIProvider();
  }
  return _provider;
}
