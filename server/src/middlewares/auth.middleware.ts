import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';
import { getStore } from '../db/store.ts';
import type { RoleName } from '../db/types.ts';
import { AppError } from './error.middleware.ts';

export interface AuthTokenPayload {
  sub: number;
  email: string;
  role: RoleName;
}

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: RoleName;
  status: 'ACTIVE' | 'SUSPENDED';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

async function resolveUserFromToken(token: string): Promise<AuthenticatedUser | null> {
  const decoded = jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
  }) as unknown as AuthTokenPayload;

  const userId = Number(decoded?.sub);
  if (!Number.isInteger(userId) || userId <= 0) {
    return null;
  }

  const store = getStore();
  const user = await store.findUserById(userId);
  if (!user || user.status !== 'ACTIVE') {
    return null;
  }

  const role = await store.findRoleById(user.roleId);
  if (!role) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    role: role.name,
    status: user.status,
  };
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      next(new AppError(401, 'Authentication required. Please provide a Bearer token.'));
      return;
    }
    const user = await resolveUserFromToken(token);
    if (!user) {
      next(new AppError(401, 'Invalid, expired, or suspended account token.'));
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired authentication token.'));
  }
}

export async function optionalAuthenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      next();
      return;
    }
    const user = await resolveUserFromToken(token);
    if (user) {
      req.user = user;
    }
    next();
  } catch {
    next();
  }
}
