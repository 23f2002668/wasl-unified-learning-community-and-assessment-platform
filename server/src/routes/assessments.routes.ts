import { Router } from 'express';
import { z } from 'zod';
import { AssessmentController } from '../controllers/AssessmentController.ts';
import { AttemptController } from '../controllers/AttemptController.ts';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware.ts';
import { requireRoles } from '../middlewares/rbac.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { isSafeHttpUrl, validateBody, validateQuery } from '../middlewares/validate.middleware.ts';

const listQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  type: z.enum(['MCQ', 'CODING']).optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED']).optional(),
  availability: z.enum(['available', 'upcoming', 'closed', 'all']).optional(),
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
  sort: z.enum(['createdAt', 'title', 'startAt', 'endAt', 'difficulty']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().min(1).max(1000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  mine: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .transform((v) => v === true || v === 'true')
    .optional(),
});

const safeUrlSchema = z
  .string()
  .trim()
  .max(512)
  .refine(isSafeHttpUrl, 'Media URL must use http, https, or a relative path');

const createAssessmentSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(4000),
  type: z.enum(['MCQ', 'CODING']),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  categoryId: z.number().int().positive(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED']).optional(),
  capacity: z.number().int().positive().max(100000).nullable().optional(),
  attemptLimit: z.number().int().min(1).max(20).optional(),
  timeLimitMinutes: z.number().int().min(1).max(600).nullable().optional(),
  startAt: z.string().datetime({ offset: true }).nullable().optional(),
  endAt: z.string().datetime({ offset: true }).nullable().optional(),
  mediaUrl: safeUrlSchema.nullable().optional(),
});

const updateAssessmentSchema = createAssessmentSchema.partial();

const createQuestionSchema = z.object({
  prompt: z.string().trim().min(5).max(3000),
  questionType: z.enum(['MCQ', 'CODING', 'SHORT_TEXT']),
  points: z.number().int().min(1).max(500),
  position: z.number().int().min(1).max(500).optional(),
  codeLanguage: z.string().trim().max(48).nullable().optional(),
  starterCode: z.string().max(10000).nullable().optional(),
  options: z
    .array(
      z.object({
        optionText: z.string().trim().min(1).max(1000),
        isCorrect: z.boolean(),
      })
    )
    .max(10)
    .optional(),
});

export const assessmentsRouter = Router();

assessmentsRouter.get(
  '/',
  optionalAuthenticate,
  validateQuery(listQuerySchema),
  asyncHandler(AssessmentController.list)
);
assessmentsRouter.get('/:id', optionalAuthenticate, asyncHandler(AssessmentController.getById));

assessmentsRouter.post(
  '/',
  authenticate,
  requireRoles('EDUCATOR', 'ADMIN'),
  validateBody(createAssessmentSchema),
  asyncHandler(AssessmentController.create)
);
assessmentsRouter.put(
  '/:id',
  authenticate,
  requireRoles('EDUCATOR', 'ADMIN'),
  validateBody(updateAssessmentSchema),
  asyncHandler(AssessmentController.update)
);
assessmentsRouter.delete(
  '/:id',
  authenticate,
  requireRoles('EDUCATOR', 'ADMIN'),
  asyncHandler(AssessmentController.remove)
);
assessmentsRouter.post(
  '/:id/questions',
  authenticate,
  requireRoles('EDUCATOR', 'ADMIN'),
  validateBody(createQuestionSchema),
  asyncHandler(AssessmentController.addQuestion)
);

// Attempts nested under assessments
assessmentsRouter.post(
  '/:id/attempts',
  authenticate,
  requireRoles('STUDENT'),
  asyncHandler(AttemptController.start)
);
assessmentsRouter.get(
  '/:id/attempts',
  authenticate,
  requireRoles('EDUCATOR', 'ADMIN'),
  asyncHandler(AttemptController.listByAssessment)
);
