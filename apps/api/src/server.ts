import './utils/env.js';
import { buildApp } from './app.js';
import { createSocketServer } from './sockets/socket.server.js';
import { env } from './utils/env.js';
import { logger } from './utils/logger.js';
import { prisma } from '@spurmart/database';

async function start() {
  const app = await buildApp();
  const port = Number(process.env.PORT ?? env.API_PORT);

  // Attach Socket.IO to Fastify's underlying http.Server before listening
  createSocketServer(app.server);

  await app.listen({ port, host: '0.0.0.0' });

  logger.info(`API server running on http://localhost:${port}`);
  logger.info(`Socket.IO listening on ws://localhost:${port}`);

  if (!env.OPENAI_API_KEY) {
    logger.warn('OPENAI_API_KEY not set — AI replies will not work');
  }

  const shutdown = async () => {
    logger.info('Shutting down...');
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
