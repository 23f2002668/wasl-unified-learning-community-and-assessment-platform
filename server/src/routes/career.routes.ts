import { Router } from 'express';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { getStore } from '../db/store.ts';

export const careerRouter = Router();

// GET /api/career/jobs — learner-visible list of OPEN roles
careerRouter.get('/jobs', authenticate, asyncHandler(async (_req, res) => {
  const store = getStore();
  const jobs = await store.listJobs();
  const items = jobs
    .filter((j) => j.status === 'OPEN')
    .map((j) => ({
      id: j.id,
      title: j.title,
      department: j.department,
      location: j.location,
      employmentType: j.employmentType,
      status: j.status,
      description: j.description,
      createdAt: j.createdAt,
      initials: j.title
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase(),
      match: 85,   // placeholder — you can compute a real match from user skills later
    }));
  res.json({ items });
}));
