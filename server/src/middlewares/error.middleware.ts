import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { StoreConstraintError } from '../db/store.ts';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.path}`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof StoreConstraintError) {
    const status = err.code === 'UNIQUE' ? 409 : err.code === 'NOT_FOUND' ? 404 : 400;
    res.status(status).json({
      ok: false,
      error: err.message,
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      ok: false,
      error: 'Malformed JSON request body.',
    });
    return;
  }

  console.error('[API Error]', err);
  res.status(500).json({
    ok: false,
    error: 'An unexpected server error occurred.',
  });
}
