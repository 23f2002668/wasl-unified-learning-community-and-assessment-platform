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

export const adminRouter = Router();

adminRouter.use(authenticate, requireRoles('ADMIN'));
adminRouter.get('/users', asyncHandler(AdminController.listUsers));
adminRouter.patch(
  '/users/:id/role',
  validateBody(updateRoleSchema),
  asyncHandler(AdminController.updateUserRole)
);
adminRouter.patch(
  '/users/:id/status',
  validateBody(updateStatusSchema),
  asyncHandler(AdminController.updateUserStatus)
);
adminRouter.get('/audit', asyncHandler(AdminController.listAuditLogs));
adminRouter.get('/analytics', asyncHandler(AdminController.getAnalytics));
