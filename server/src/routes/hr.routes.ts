import { Router } from 'express';
import { z } from 'zod';
import { HrController } from '../controllers/HrController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { requireRoles } from '../middlewares/rbac.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';

const createJobSchema = z.object({
  title: z.string().trim().min(3).max(160),
  department: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(120),
  employmentType: z.string().trim().max(60).optional(),
  status: z.enum(['OPEN', 'PAUSED', 'CLOSED']).optional(),
  description: z.string().trim().max(4000).optional(),
});

const updateStageSchema = z.object({
  stage: z.enum(['APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'REJECTED']),
  notes: z.string().trim().max(2000).optional(),
});

export const hrRouter = Router();

hrRouter.use(authenticate, requireRoles('HR', 'ADMIN'));
hrRouter.get('/jobs', asyncHandler(HrController.listJobs));
hrRouter.post('/jobs', validateBody(createJobSchema), asyncHandler(HrController.createJob));
hrRouter.get('/candidates', asyncHandler(HrController.listCandidates));
hrRouter.patch(
  '/candidates/:id/stage',
  validateBody(updateStageSchema),
  asyncHandler(HrController.updateCandidateStage)
);
