import { Router } from 'express';
import { z } from 'zod';
import { AttemptController } from '../controllers/AttemptController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { requireRoles } from '../middlewares/rbac.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';

const submitAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        selectedOptionId: z.number().int().positive().nullable().optional(),
        answerText: z.string().max(10000).nullable().optional(),
        codeSubmission: z.string().max(50000).nullable().optional(),
      })
    )
    .min(1)
    .max(200),
});

export const attemptsRouter = Router();

attemptsRouter.get('/me', authenticate, requireRoles('STUDENT'), asyncHandler(AttemptController.myAttempts));
attemptsRouter.post(
  '/:attemptId/submit',
  authenticate,
  requireRoles('STUDENT'),
  validateBody(submitAttemptSchema),
  asyncHandler(AttemptController.submit)
);
