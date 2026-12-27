import { Router } from 'express';
import { healthRouter } from './health.routes.ts';
import { authRouter } from './auth.routes.ts';
import { categoriesRouter } from './categories.routes.ts';
import { assessmentsRouter } from './assessments.routes.ts';
import { attemptsRouter } from './attempts.routes.ts';
import { notificationsRouter } from './notifications.routes.ts';
import { hrRouter } from './hr.routes.ts';
import { adminRouter } from './admin.routes.ts';
import { coursesRouter } from './courses.routes.ts';
import { projectsRouter } from './projects.routes.ts';
import { careerRouter } from './career.routes.ts';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/assessments', assessmentsRouter);
apiRouter.use('/attempts', attemptsRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/hr', hrRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/courses', coursesRouter);
apiRouter.use('/projects', projectsRouter);
apiRouter.use('/career', careerRouter);