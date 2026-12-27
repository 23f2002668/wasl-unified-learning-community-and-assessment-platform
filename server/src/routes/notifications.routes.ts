import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';

export const notificationsRouter = Router();

notificationsRouter.use(authenticate);
notificationsRouter.get('/', asyncHandler(NotificationController.list));
notificationsRouter.patch('/:id/read', asyncHandler(NotificationController.markRead));
