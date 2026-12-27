import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';
import { getStore } from '../db/store.ts';

const progressSchema = z.object({
  checklistDone: z.array(z.number().int().positive()).optional(),
  repoUrl: z.string().trim().max(512).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  action: z.enum(['save', 'submit']).optional(),
});

export const projectsRouter = Router();

// GET /api/projects — list all projects + user's submission state
projectsRouter.get('/', authenticate, asyncHandler(async (req, res) => {
  const store = getStore();
  const userId = (req as any).user?.id as number | undefined;

  const [projects, submissions] = await Promise.all([
    store.listProjects(),
    userId ? store.listSubmissionsByUser(userId) : Promise.resolve([]),
  ]);
  const byProject = new Map(submissions.map((s) => [s.projectId, s]));

  const items = await Promise.all(projects.map(async (p) => {
    const checklist = await store.listChecklistByProject(p.id);
    const sub = byProject.get(p.id);
    const done = new Set(sub?.checklistDone ?? []);
    return {
      ...p,
      checklist: checklist.map((c) => ({ id: c.id, label: c.label, position: c.position, done: done.has(c.id) })),
      checklistTotal: checklist.length,
      checklistDone: done.size,
      progress: checklist.length > 0 ? Math.round((done.size / checklist.length) * 100) : 0,
      submission: sub
        ? {
            id: sub.id,
            status: sub.status,
            repoUrl: sub.repoUrl,
            notes: sub.notes,
            submittedAt: sub.submittedAt,
            createdAt: sub.createdAt,
            updatedAt: sub.updatedAt,
          }
        : null,
    };
  }));

  res.json({ items });
}));

// GET /api/projects/:id — one project with checklist + submission
projectsRouter.get('/:id', authenticate, asyncHandler(async (req, res) => {
  const store = getStore();
  const id = Number(req.params.id);
  const userId = (req as any).user?.id as number | undefined;

  const project = await store.findProjectById(id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const [checklist, sub] = await Promise.all([
    store.listChecklistByProject(id),
    userId ? store.findSubmission(userId, id) : Promise.resolve(null),
  ]);
  const done = new Set(sub?.checklistDone ?? []);

  res.json({
    project,
    checklist: checklist.map((c) => ({ id: c.id, label: c.label, position: c.position, done: done.has(c.id) })),
    submission: sub,
  });
}));

// POST /api/projects/:id/progress — create/update submission, optionally submit
projectsRouter.post(
  '/:id/progress',
  authenticate,
  validateBody(progressSchema),
  asyncHandler(async (req, res) => {
    const store = getStore();
    const id = Number(req.params.id);
    const userId = (req as any).user?.id as number;
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });

    const project = await store.findProjectById(id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const { checklistDone, repoUrl, notes, action } = req.body as z.infer<typeof progressSchema>;

    let sub = await store.findSubmission(userId, id);
    if (!sub) sub = await store.createSubmission({ userId, projectId: id });

    const patch: any = {};
    if (checklistDone !== undefined) patch.checklistDone = Array.from(new Set(checklistDone));
    if (repoUrl !== undefined) patch.repoUrl = repoUrl;
    if (notes !== undefined) patch.notes = notes;
    if (action === 'submit') {
      patch.status = 'SUBMITTED';
      patch.submittedAt = new Date();
    }

    const updated = await store.updateSubmission(sub.id, patch);
    res.json({ submission: updated });
  })
);
