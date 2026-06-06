import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { healthRoutes } from './routes/health.routes.js';
import { chatRoutes } from './routes/chat.routes.js';
import { voiceRoutes } from './routes/voice.routes.js';
import { registerErrorHandler } from './middleware/error.middleware.js';
import { env } from './utils/env.js';

export async function buildApp() {
  const app = Fastify({
    logger: false,
    trustProxy: true,
  });

  await app.register(cors, {
    origin: env.WEB_ORIGIN,
    credentials: true,
  });

  await app.register(rateLimit, {
    global: true,
    max: 30,
    timeWindow: '1 minute',
    errorResponseBuilder: () => ({
      error: 'Too many requests. Please slow down.',
      code: 'RATE_LIMITED',
    }),
  });

  registerErrorHandler(app);

  await app.register(healthRoutes);
  await app.register(chatRoutes);
  await app.register(voiceRoutes);

  return app;
}
