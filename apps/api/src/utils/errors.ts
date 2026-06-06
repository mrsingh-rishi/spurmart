export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly code: string = 'INTERNAL_ERROR',
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not found') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed') {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class LLMError extends AppError {
  constructor(message = 'LLM service unavailable') {
    super(message, 503, 'LLM_ERROR');
    this.name = 'LLMError';
  }
}

export const FRIENDLY_ERROR_MESSAGE =
  "Sorry, I'm having trouble responding right now. Please try again in a moment.";
