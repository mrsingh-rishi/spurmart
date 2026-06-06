import { Server } from 'socket.io';
import type { ServerToClientEvents, ClientToServerEvents } from '@spurmart/shared';
import { env } from '../utils/env.js';
import { logger } from '../utils/logger.js';
import { registerChatSocket } from './chat.socket.js';
import type { Server as HttpServer } from 'http';

export function createSocketServer(httpServer: HttpServer) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer as any, {
    cors: {
      origin: env.WEB_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  registerChatSocket(io);
  logger.info('Socket.IO server initialized');
  return io;
}
