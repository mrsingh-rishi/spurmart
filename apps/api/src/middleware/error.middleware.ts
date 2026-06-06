import type { FastifyInstance, FastifyError } from 'fastify';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error: FastifyError | AppError | Error, _request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: error.message,
        code: error.code,
      });
    }

    // Fastify validation errors
    if ((error as FastifyError).statusCode === 400) {
      return reply.status(400).send({
        error: error.message,
        code: 'VALIDATION_ERROR',
      });
    }

    logger.error('Unhandled server error', error);
    return reply.status(500).send({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  });
}
