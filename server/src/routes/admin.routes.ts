import { Router } from 'express';
import { z } from 'zod';
import { AdminController } from '../controllers/AdminController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { requireRoles } from '../middlewares/rbac.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';

const updateRoleSchema = z.object({
  role: z.enum(['ADMIN', 'EDUCATOR', 'HR', 'STUDENT']),
});

const updateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
});

const updateModerationStatusSchema = z.object({
  status: z.enum(['pending', 'flagged', 'resolved']),
});

const createUserSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/\d/, 'Password must contain a number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain a symbol'),
  role: z.enum(['ADMIN', 'EDUCATOR', 'HR', 'STUDENT']),
  displayName: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(120).nullable().optional(),
  organization: z.string().trim().max(150).nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(50).optional(),
});

export const adminRouter = Router();

adminRouter.use(authenticate, requireRoles('ADMIN'));

// Users
adminRouter.get('/users', asyncHandler(AdminController.listUsers));
adminRouter.patch('/users/:id/role', validateBody(updateRoleSchema), asyncHandler(AdminController.updateUserRole));
adminRouter.patch('/users/:id/status', validateBody(updateStatusSchema), asyncHandler(AdminController.updateUserStatus));
adminRouter.post('/users', validateBody(createUserSchema), asyncHandler(AdminController.createUser));
adminRouter.delete('/users/:id', asyncHandler(AdminController.deleteUser));

// Courses
adminRouter.get('/courses', asyncHandler(AdminController.listCourses));
adminRouter.delete('/courses/:id', asyncHandler(AdminController.deleteCourse));

// Projects
adminRouter.get('/projects', asyncHandler(AdminController.listProjects));
adminRouter.delete('/projects/:id', asyncHandler(AdminController.deleteProject));

// Jobs
adminRouter.get('/jobs', asyncHandler(AdminController.listJobs));
adminRouter.delete('/jobs/:id', asyncHandler(AdminController.deleteJob));

// Assessments
adminRouter.get('/assessments', asyncHandler(AdminController.listAssessments));
adminRouter.delete('/assessments/:id', asyncHandler(AdminController.deleteAssessment));

// Shorts
adminRouter.get('/shorts', asyncHandler(AdminController.listShorts));
adminRouter.delete('/shorts/:id', asyncHandler(AdminController.deleteShort));

// Ops
adminRouter.get('/audit', asyncHandler(AdminController.listAuditLogs));
adminRouter.get('/analytics', asyncHandler(AdminController.getAnalytics));

// Moderation
adminRouter.get('/moderation', asyncHandler(AdminController.listModeration));
adminRouter.patch(
    '/moderation/:id/status',
    validateBody(updateModerationStatusSchema),
    asyncHandler(AdminController.updateModerationStatus)
);
adminRouter.post('/moderation/:id/remove', asyncHandler(AdminController.removeModerationTarget));