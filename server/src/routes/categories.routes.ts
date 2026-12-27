import { Router } from 'express';
import { z } from 'zod';
import { CategoryController } from '../controllers/CategoryController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { requireRoles } from '../middlewares/rbac.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';

const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).default(''),
});

export const categoriesRouter = Router();

categoriesRouter.get('/', asyncHandler(CategoryController.list));
categoriesRouter.post(
  '/',
  authenticate,
  requireRoles('ADMIN'),
  validateBody(createCategorySchema),
  asyncHandler(CategoryController.create)
);
