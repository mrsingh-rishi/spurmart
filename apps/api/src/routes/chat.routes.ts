import type { FastifyInstance } from 'fastify';
import { RestSendSchema, SessionIdParamSchema } from '@spurmart/shared';
import { validate } from '../utils/validation.js';
import { handleRestChatSend } from '../services/chat.service.js';
import { createNewConversation, resetConversation } from '../services/conversation.service.js';
import { getAllMessages } from '../services/message.service.js';
import { AppError } from '../utils/errors.js';

export async function chatRoutes(app: FastifyInstance) {
  // POST /chat/message — REST endpoint (assignment compliance + non-realtime fallback)
  app.post('/chat/message', async (request, reply) => {
    const body = validate(RestSendSchema, request.body);
    const result = await handleRestChatSend({
      message: body.message,
      sessionId: body.sessionId,
      visitorId: body.visitorId,
    });
    return reply.send(result);
  });

  // GET /chat/:sessionId/messages — fetch conversation history
  app.get<{ Params: { sessionId: string } }>(
    '/chat/:sessionId/messages',
    async (request, reply) => {
      const { sessionId } = validate(SessionIdParamSchema, request.params);
      const messages = await getAllMessages(sessionId);
      return reply.send({ sessionId, messages });
    },
  );

  // POST /chat/session — create a new session
  app.post('/chat/session', async (_request, reply) => {
    const conversation = await createNewConversation();
    return reply.status(201).send({ sessionId: conversation.id });
  });

  // DELETE /chat/:sessionId — reset/delete a conversation
  app.delete<{ Params: { sessionId: string }; Body: { visitorId?: string } }>(
    '/chat/:sessionId',
    async (request, reply) => {
      const { sessionId } = validate(SessionIdParamSchema, request.params);
      const visitorId = (request.body as { visitorId?: string } | null)?.visitorId;
      try {
        await resetConversation(sessionId, visitorId);
        return reply.status(204).send();
      } catch (err) {
        if (err instanceof AppError && err.statusCode === 404) {
          return reply.status(404).send({ error: 'Session not found', code: 'NOT_FOUND' });
        }
        throw err;
      }
    },
  );
}
