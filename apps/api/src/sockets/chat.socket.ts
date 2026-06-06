import type { Server, Socket } from 'socket.io';
import type {
  ChatSendPayload,
  ChatResetPayload,
  ServerToClientEvents,
  ClientToServerEvents,
} from '@spurmart/shared';
import { SendMessageSchema, ResetSchema } from '@spurmart/shared';
import { handleChatSend } from '../services/chat.service.js';
import { resetConversation } from '../services/conversation.service.js';
import { socketRateLimit, cleanupSocketBucket } from '../middleware/rateLimit.middleware.js';
import { logger } from '../utils/logger.js';
import { FRIENDLY_ERROR_MESSAGE } from '../utils/errors.js';

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function registerChatSocket(io: TypedServer) {
  io.on('connection', (socket: TypedSocket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('chat:send', async (payload: ChatSendPayload) => {
      if (!socketRateLimit(socket)) {
        socket.emit('chat:error', {
          sessionId: payload.sessionId,
          message: 'Too many messages. Please slow down.',
        });
        return;
      }

      const parsed = SendMessageSchema.safeParse(payload);
      if (!parsed.success) {
        socket.emit('chat:error', {
          sessionId: payload.sessionId,
          message: 'Invalid message payload.',
        });
        return;
      }

      const { sessionId, clientMessageId, message, visitorId } = parsed.data;

      const result = await handleChatSend({
        sessionId,
        clientMessageId,
        message,
        visitorId,
        onToken: (sid, messageId, delta) => {
          socket.emit('chat:token', { sessionId: sid, messageId, delta });
        },
        onDone: (sid, aiMessage) => {
          socket.emit('chat:done', { sessionId: sid, message: aiMessage });
        },
        onError: (sid, errorMessage) => {
          socket.emit('chat:error', { sessionId: sid, message: errorMessage });
        },
      });

      if (result) {
        // Join the socket to the conversation room so future events can be broadcast
        await socket.join(`conversation:${result.sessionId}`);

        socket.emit('chat:ack', {
          sessionId: result.sessionId,
          userMessage: result.userMessage,
        });
      }
    });

    socket.on('chat:reset', async (payload: ChatResetPayload) => {
      const parsed = ResetSchema.safeParse(payload);
      if (!parsed.success) {
        socket.emit('chat:error', { message: 'Invalid reset payload.' });
        return;
      }

      try {
        await resetConversation(parsed.data.sessionId, parsed.data.visitorId);
        socket.emit('chat:reset:done', { sessionId: parsed.data.sessionId });
      } catch {
        socket.emit('chat:error', {
          sessionId: parsed.data.sessionId,
          message: FRIENDLY_ERROR_MESSAGE,
        });
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
      cleanupSocketBucket(socket.id);
    });
  });
}
