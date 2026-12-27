import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';
import { getStore } from '../db/store.ts';

const progressSchema = z.object({
  lessonId: z.number().int().positive(),
  completed: z.boolean(),
});

export const coursesRouter = Router();

// GET /api/courses — all published, with my-enrollment attached if logged in
coursesRouter.get('/', authenticate, asyncHandler(async (req, res) => {
  const store = getStore();
  const userId = (req as any).user?.id as number | undefined;

  const [courses, enrollments] = await Promise.all([
    store.listCourses(),
    userId ? store.listEnrollmentsByUser(userId) : Promise.resolve([]),
  ]);

  const enrByCourse = new Map(enrollments.map((e) => [e.courseId, e]));
  const published = courses.filter((c) => c.status === 'PUBLISHED');

  const items = await Promise.all(published.map(async (c) => {
    const lessons = await store.listLessonsByCourse(c.id);
    const enr = enrByCourse.get(c.id);
    const completed = new Set(enr?.completedLessonIds ?? []);
    return {
      ...c,
      lessonCount: lessons.length,
      enrolled: Boolean(enr),
      completedCount: completed.size,
      completedLessonIds: Array.from(completed),
      lastViewedLessonId: enr?.lastViewedLessonId ?? null,
      progress: lessons.length > 0 ? Math.round((completed.size / lessons.length) * 100) : 0,
    };
  }));

  res.json({ items });
}));

// GET /api/courses/:slug — one course + lessons + my enrollment
coursesRouter.get('/:slug', authenticate, asyncHandler(async (req, res) => {
  const store = getStore();
  const slug = String(req.params.slug);
  const userId = (req as any).user?.id as number | undefined;

  const course = await store.findCourseBySlug(slug);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const [lessons, enrollment] = await Promise.all([
    store.listLessonsByCourse(course.id),
    userId ? store.findEnrollment(userId, course.id) : Promise.resolve(null),
  ]);

  const completed = new Set(enrollment?.completedLessonIds ?? []);
  const lessonsWithStatus = lessons.map((l) => ({ ...l, completed: completed.has(l.id) }));

  res.json({
    course,
    lessons: lessonsWithStatus,
    enrollment: enrollment ?? null,
    progress: lessons.length > 0 ? Math.round((completed.size / lessons.length) * 100) : 0,
  });
}));

// POST /api/courses/:slug/enroll — idempotent
coursesRouter.post('/:slug/enroll', authenticate, asyncHandler(async (req, res) => {
  const store = getStore();
  const slug = String(req.params.slug);
  const userId = (req as any).user?.id as number;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const course = await store.findCourseBySlug(slug);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const enrollment = await store.createEnrollment({ userId, courseId: course.id });
  res.status(201).json({ enrollment });
}));

// POST /api/courses/:slug/progress — toggle lesson completion
coursesRouter.post('/:slug/progress', authenticate, validateBody(progressSchema), asyncHandler(async (req, res) => {
  const store = getStore();
  const slug = String(req.params.slug);
  const userId = (req as any).user?.id as number;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const course = await store.findCourseBySlug(slug);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const enrollment = await store.findEnrollment(userId, course.id);
  if (!enrollment) return res.status(404).json({ error: 'Not enrolled in this course' });

  const { lessonId, completed } = req.body as z.infer<typeof progressSchema>;
  const set = new Set(enrollment.completedLessonIds);
  if (completed) set.add(lessonId);
  else set.delete(lessonId);

  const updated = await store.updateEnrollmentProgress(enrollment.id, {
    completedLessonIds: Array.from(set),
    lastViewedLessonId: lessonId,
  });
  res.json({ enrollment: updated });
}));
