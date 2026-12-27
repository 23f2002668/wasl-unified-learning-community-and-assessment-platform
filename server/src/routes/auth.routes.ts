import { Router } from 'express';
import { z } from 'zod';
import { AuthController } from '../controllers/AuthController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { isSafeHttpUrl, validateBody } from '../middlewares/validate.middleware.ts';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(128),
  role: z.enum(['STUDENT', 'EDUCATOR', 'HR']).optional(),
  organization: z.string().trim().max(150).optional(),
  location: z.string().trim().max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
});

const profilePatchSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  bio: z.string().trim().max(1000).optional(),
  avatarUrl: z
    .string()
    .trim()
    .max(512)
    .refine(isSafeHttpUrl, 'Avatar URL must use http, https, or a relative path')
    .nullable()
    .optional(),
  location: z.string().trim().max(120).nullable().optional(),
  organization: z.string().trim().max(150).nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
});

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), asyncHandler(AuthController.register));
authRouter.post('/login', validateBody(loginSchema), asyncHandler(AuthController.login));
authRouter.get('/me', authenticate, asyncHandler(AuthController.me));
authRouter.patch('/me', authenticate, validateBody(profilePatchSchema), asyncHandler(AuthController.updateProfile));
