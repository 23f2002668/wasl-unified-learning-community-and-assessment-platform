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
  salary: z.string().trim().max(60).nullable().optional(),
});

const updateJobSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  department: z.string().trim().min(2).max(100).optional(),
  location: z.string().trim().min(2).max(120).optional(),
  employmentType: z.string().trim().max(60).optional(),
  status: z.enum(['OPEN', 'PAUSED', 'CLOSED']).optional(),
  description: z.string().trim().max(4000).optional(),
  salary: z.string().trim().max(60).nullable().optional(),
});

const updateStageSchema = z.object({
  stage: z.enum(['APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED']),
  notes: z.string().trim().max(2000).optional(),
});

const updateInterviewSchema = z.object({
  status: z.enum(['today', 'scheduled', 'completed']).optional(),
  day: z.string().trim().max(4).optional(),
  month: z.string().trim().max(8).optional(),
  time: z.string().trim().max(8).optional(),
  meetingRoom: z.string().trim().max(120).optional(),
});

export const hrRouter = Router();
hrRouter.use(authenticate, requireRoles('HR', 'ADMIN'));

hrRouter.get('/jobs', asyncHandler(HrController.listJobs));
hrRouter.post('/jobs', validateBody(createJobSchema), asyncHandler(HrController.createJob));
hrRouter.patch('/jobs/:id', validateBody(updateJobSchema), asyncHandler(HrController.updateJob));
hrRouter.delete('/jobs/:id', asyncHandler(HrController.deleteJob));   // ← NEW

hrRouter.get('/candidates', asyncHandler(HrController.listCandidates));
hrRouter.get('/candidates/:id', asyncHandler(HrController.getCandidate));
hrRouter.patch('/candidates/:id/stage', validateBody(updateStageSchema), asyncHandler(HrController.updateCandidateStage));

hrRouter.get('/interviews', asyncHandler(HrController.listInterviews));
hrRouter.patch('/interviews/:id', validateBody(updateInterviewSchema), asyncHandler(HrController.updateInterviewStatus));