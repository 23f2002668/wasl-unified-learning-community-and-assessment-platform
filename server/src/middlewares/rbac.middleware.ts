import type { Request, Response, NextFunction } from 'express';
import type { RoleName } from '../db/types.ts';
import { AppError } from './error.middleware.ts';

export function requireRoles(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required.'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          403,
          `Access denied. Required role: ${allowedRoles.join(' or ')}.`
        )
      );
      return;
    }
    next();
  };
}
