import { Router } from 'express';
import { z } from 'zod';
import { ProfileController } from '../controllers/ProfileController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(120).nullable().optional(),
  organization: z.string().trim().max(150).nullable().optional(),
  avatarUrl: z.string().trim().max(512).nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(50).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/\d/, 'Password must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain a symbol'),
});

export const profileRouter = Router();

profileRouter.use(authenticate);
profileRouter.get('/me', asyncHandler(ProfileController.me));
profileRouter.patch('/me', validateBody(updateProfileSchema), asyncHandler(ProfileController.updateProfile));
profileRouter.get('/stats', asyncHandler(ProfileController.stats));
profileRouter.post('/password', validateBody(changePasswordSchema), asyncHandler(ProfileController.changePassword));
profileRouter.delete('/account', asyncHandler(ProfileController.deactivateAccount));
