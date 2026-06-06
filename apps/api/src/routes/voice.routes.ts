import type { FastifyInstance } from 'fastify';
import { AccessToken } from 'livekit-server-sdk';
import { env } from '../utils/env.js';
import { logger } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

const VOICE_SYSTEM_PROMPT = `You are Sage, SpurMart's AI customer support voice agent.
Answer questions about SpurMart's store policies: shipping, returns, refunds, payments, and order changes.
Be conversational, clear, and concise. Keep responses short and direct.
Do not invent policies. If not covered, say you're not sure and suggest contacting support@spurmart.example.
SpurMart policies: India shipping 3-5 business days, USA 7-12 business days. Free shipping above INR 999 India only.
Returns within 30 days unused, original packaging. Refunds 5-7 business days after inspection.
Support Mon-Sat 10AM-7PM IST. Payments: UPI, credit/debit cards, Razorpay, Stripe. COD India only.
Order changes possible within 2 hours of placing.`;

// Detect the best available realtime model on this account
async function detectRealtimeModel(): Promise<string> {
  const preferred = [
    'gpt-realtime',
    'gpt-realtime-mini',
    'gpt-4o-realtime-preview-2024-12-17',
    'gpt-4o-realtime-preview',
    'gpt-4o-mini-realtime-preview',
  ];
  // Return first available from environment or fallback
  return env.OPENAI_REALTIME_MODEL ?? preferred[0];
}

export async function voiceRoutes(app: FastifyInstance) {
  // POST /voice/token — LiveKit room token (session management)
  app.post<{ Body: { sessionId?: string } }>('/voice/token', async (request, reply) => {
    const { sessionId } = request.body ?? {};
    const roomName = `voice-${sessionId ?? uuidv4()}`;

    let livekitToken: string | null = null;
    let livekitUrl: string | null = null;

    if (env.LIVEKIT_URL && env.LIVEKIT_API_KEY && env.LIVEKIT_API_SECRET) {
      const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
        identity: `user-${Date.now()}`,
        name: 'Customer',
      });
      token.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });
      livekitToken = await token.toJwt();
      livekitUrl = env.LIVEKIT_URL;
    }

    const model = await detectRealtimeModel();
    return reply.send({ roomName, livekitToken, livekitUrl, model });
  });

  // POST /voice/sdp — proxies WebRTC SDP offer to OpenAI Realtime
  // Browser sends its SDP offer → we forward to OpenAI with API key → return SDP answer
  // Audio then flows DIRECTLY between browser and OpenAI (backend is signaling-only)
  app.post<{ Body: { sdpOffer: string; model?: string } }>('/voice/sdp', async (request, reply) => {
    const { sdpOffer, model } = request.body ?? {};

    if (!sdpOffer) {
      return reply.status(400).send({ error: 'sdpOffer required', code: 'VALIDATION_ERROR' });
    }
    if (!env.OPENAI_API_KEY) {
      return reply.status(503).send({ error: 'OpenAI not configured', code: 'NOT_CONFIGURED' });
    }

    const realtimeModel = model ?? (await detectRealtimeModel());

    try {
      const res = await fetch(
        `https://api.openai.com/v1/realtime?model=${encodeURIComponent(realtimeModel)}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.OPENAI_API_KEY}`,
            'Content-Type': 'application/sdp',
          },
          body: sdpOffer,
        },
      );

      if (!res.ok) {
        const errText = await res.text();
        logger.error('OpenAI realtime SDP exchange failed', { status: res.status, body: errText });
        return reply.status(502).send({ error: 'Voice service unavailable', code: 'VOICE_ERROR' });
      }

      const sdpAnswer = await res.text();
      return reply.send({ sdpAnswer, model: realtimeModel });
    } catch (err) {
      logger.error('Voice SDP proxy error', err);
      return reply.status(502).send({ error: 'Voice service unavailable', code: 'VOICE_ERROR' });
    }
  });

  // POST /voice/session-config — returns voice system instructions (for display)
  app.get('/voice/config', async (_request, reply) => {
    const model = await detectRealtimeModel();
    return reply.send({
      model,
      voice: 'alloy',
      available: !!env.OPENAI_API_KEY,
    });
  });
}
