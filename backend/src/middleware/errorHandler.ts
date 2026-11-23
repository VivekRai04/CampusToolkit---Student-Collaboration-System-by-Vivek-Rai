import type { Request, Response, NextFunction } from 'express';
import { ENV } from '../config/env.js';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Server-side audit logging: only log stack trace internally
  console.error('[Unhandled API Exception]:', {
    message: err.message,
    name: err.name,
    stack: ENV.NODE_ENV === 'development' ? err.stack : undefined,
  });

  const statusCode = err.status && typeof err.status === 'number' && err.status >= 400 && err.status < 600
    ? err.status
    : 500;

  // Never leak raw SQL error codes, database trace, or internal syntax errors to clients
  const clientMessage = statusCode === 500
    ? 'Internal server error'
    : err.message || 'Request failed';

  res.status(statusCode).json({ error: clientMessage });
}
