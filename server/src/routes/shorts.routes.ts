import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';
import { getStore } from '../db/store.ts';
import { computeInitials, type ShortRecord } from '../db/types.ts';

const createShortSchema = z.object({
    title: z.string().trim().min(3).max(180),
    category: z.string().trim().min(1).max(40),
    youtubeId: z.string().trim().max(32).nullable().optional(),
    caption: z.string().trim().max(2000).optional(),
    status: z.enum(['published', 'draft']).optional(),
});

const likeSchema = z.object({
    delta: z.union([z.literal(1), z.literal(-1)]),
});

const statusSchema = z.object({
    status: z.enum(['published', 'draft', 'processing']),
});

export const shortsRouter = Router();
shortsRouter.use(authenticate);

interface EnrichedShort extends ShortRecord {
    authorName: string;
    authorInitials: string;
    isOwn: boolean;
}

async function enrich(short: ShortRecord, userId: number | undefined): Promise<EnrichedShort> {
    const store = getStore();
    const profile = await store.findProfileByUserId(short.authorId);
    const authorName = profile?.displayName ?? 'WASL Learner';
    return {
        ...short,
        authorName,
        authorInitials: computeInitials(authorName),
        isOwn: short.authorId === userId,
    };
}

// GET /api/shorts — published shorts for the community feed
shortsRouter.get('/', asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    const all = await store.listShorts();
    const published = all.filter((s) => s.status === 'published');
    const items = await Promise.all(published.map((s) => enrich(s, userId)));
    res.json({ items });
}));

// GET /api/shorts/mine — own shorts across all statuses
shortsRouter.get('/mine', asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
    }
    const mine = await store.listShortsByAuthor(userId);
    const items = await Promise.all(mine.map((s) => enrich(s, userId)));
    res.json({ items });
}));

// POST /api/shorts — create
shortsRouter.post('/', validateBody(createShortSchema), asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
    }
    const body = req.body as z.infer<typeof createShortSchema>;
    const created = await store.createShort({
        authorId: userId,
        title: body.title,
        category: body.category,
        youtubeId: body.youtubeId ?? null,
        caption: body.caption ?? '',
        status: body.status ?? 'published',
    });
    res.status(201).json({ short: await enrich(created, userId) });
}));

// POST /api/shorts/:id/view — increment view counter
shortsRouter.post('/:id/view', asyncHandler(async (req, res) => {
    const store = getStore();
    const id = Number(req.params.id);
    const updated = await store.incrementShortViews(id);
    if (!updated) {
        res.status(404).json({ error: 'Short not found' });
        return;
    }
    res.json({ views: updated.views });
}));

// POST /api/shorts/:id/like — increment/decrement like counter
shortsRouter.post('/:id/like', validateBody(likeSchema), asyncHandler(async (req, res) => {
    const store = getStore();
    const id = Number(req.params.id);
    const { delta } = req.body as z.infer<typeof likeSchema>;
    const updated = await store.incrementShortLikes(id, delta);
    if (!updated) {
        res.status(404).json({ error: 'Short not found' });
        return;
    }
    res.json({ likes: updated.likes });
}));

// PATCH /api/shorts/:id/status — publish draft / unpublish
shortsRouter.patch('/:id/status', validateBody(statusSchema), asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    const id = Number(req.params.id);
    const short = await store.findShortById(id);
    if (!short) {
        res.status(404).json({ error: 'Short not found' });
        return;
    }
    if (short.authorId !== userId) {
        res.status(403).json({ error: 'You can only update your own shorts.' });
        return;
    }
    const { status } = req.body as z.infer<typeof statusSchema>;
    const updated = await store.updateShortStatus(id, status);
    res.json({ short: await enrich(updated!, userId) });
}));

// DELETE /api/shorts/:id — delete own short
shortsRouter.delete('/:id', asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    const id = Number(req.params.id);
    const short = await store.findShortById(id);
    if (!short) {
        res.status(404).json({ error: 'Short not found' });
        return;
    }
    if (short.authorId !== userId) {
        res.status(403).json({ error: 'You can only delete your own shorts.' });
        return;
    }
    await store.deleteShort(id);
    res.json({ ok: true });
}));