import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError } from './error.middleware.ts';

export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new AppError(400, 'Invalid request payload.', parsed.error.flatten().fieldErrors)
      );
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export function validateQuery<T extends ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      next(
        new AppError(400, 'Invalid query parameters.', parsed.error.flatten().fieldErrors)
      );
      return;
    }
    res.locals.validatedQuery = parsed.data;
    next();
  };
}

export function parsePositiveIntParam(raw: string | undefined, paramName = 'id'): number {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(400, `Invalid ${paramName}: must be a positive integer.`);
  }
  return num;
}

export function isSafeHttpUrl(raw: string): boolean {
  if (raw.startsWith('/')) {
    return !raw.startsWith('//');
  }
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
