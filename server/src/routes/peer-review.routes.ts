import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { validateBody } from '../middlewares/validate.middleware.ts';
import { getStore } from '../db/store.ts';
import { computeInitials } from '../db/types.ts';

const createRequestSchema = z.object({
    projectId: z.number().int().positive().optional(),
    projectTitle: z.string().trim().min(3).max(200).optional(),
    projectLink: z.string().trim().max(512).nullable().optional(),
    summary: z.string().trim().max(2000).optional(),
    category: z.string().trim().min(1).max(80).optional(),
    pointsOffered: z.number().int().min(10).max(200).optional(),
});

const submitReviewSchema = z.object({
    scores: z.record(z.string(), z.number().min(1).max(5)),
    feedback: z.string().trim().min(10).max(2000),
});

const LINK_RE = /^https?:\/\/\S+$/i;

export const peerReviewRouter = Router();
peerReviewRouter.use(authenticate);

function relativeTime(d: Date): string {
    const diff = Date.now() - d.getTime();
    const mins = Math.round(diff / 60_000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.round(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return d.toLocaleDateString();
}

async function authorInfo(authorId: number): Promise<{ name: string; initials: string }> {
    const store = getStore();
    const profile = await store.findProfileByUserId(authorId);
    const name = profile?.displayName ?? 'WASL Learner';
    return { name, initials: computeInitials(name) };
}

// ── Overview ──────────────────────────────────────────────────────────
peerReviewRouter.get('/overview', asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
    }

    const [profile, allRequests, myReviews] = await Promise.all([
        store.findProfileByUserId(userId),
        store.listReviewRequests(),
        store.listReviewsByReviewer(userId),
    ]);

    const reviewedRequestIds = new Set(myReviews.map((r) => r.requestId));

    const available: Array<Record<string, unknown>> = [];
    const mine: Array<Record<string, unknown>> = [];
    const done: Array<Record<string, unknown>> = [];

    for (const reqRow of allRequests) {
        const author = await authorInfo(reqRow.authorId);
        const base = {
            id: reqRow.id,
            projectTitle: reqRow.projectTitle,
            summary: reqRow.summary,
            category: reqRow.category,
            pointsOffered: reqRow.pointsOffered,
            projectLink: reqRow.projectLink,
            projectId: reqRow.projectId,
            author: author.name,
            initials: author.initials,
            submitted: relativeTime(reqRow.createdAt),
            status: reqRow.status,
        };

        if (reqRow.authorId === userId) {
            const review = await store.findReviewByRequest(reqRow.id);
            mine.push({ ...base, score: review ? review.avgScore : null });
        } else if (reviewedRequestIds.has(reqRow.id)) {
            const review = myReviews.find((r) => r.requestId === reqRow.id)!;
            done.push({ ...base, score: review.avgScore, pointsAwarded: review.pointsAwarded });
        } else if (reqRow.status === 'OPEN') {
            available.push(base);
        }
    }

    res.json({
        points: profile?.peerPoints ?? 0,
        available,
        mine,
        done,
    });
}));

// ── Eligible projects (submitted on the Projects page) ────────────────
peerReviewRouter.get('/eligible-projects', asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
    }

    const [submissions, projects, requests] = await Promise.all([
        store.listSubmissionsByUser(userId),
        store.listProjects(),
        store.listReviewRequests(),
    ]);

    const projectById = new Map(projects.map((p) => [p.id, p]));

    const items = submissions
        .filter((s) => s.status === 'SUBMITTED' || s.status === 'REVIEWED')
        .map((s) => {
            const project = projectById.get(s.projectId);
            if (!project) return null;
            const alreadyRequested = requests.some(
                (r) => r.authorId === userId && r.projectId === project.id && r.status === 'OPEN'
            );
            return {
                projectId: project.id,
                title: project.title,
                category: project.category,
                difficulty: project.difficulty,
                repoUrl: s.repoUrl,
                submittedAt: s.submittedAt,
                submissionStatus: s.status,
                alreadyRequested,
            };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

    res.json({ items });
}));

// ── Submit a review request ───────────────────────────────────────────
peerReviewRouter.post(
    '/requests',
    validateBody(createRequestSchema),
    asyncHandler(async (req, res) => {
        const store = getStore();
        const userId = (req as { user?: { id?: number } }).user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }
        const body = req.body as z.infer<typeof createRequestSchema>;

        let projectTitle: string;
        let projectLink: string | null;
        let category: string;
        let projectId: number | null = null;

        if (body.projectId !== undefined) {
            // Attach to an existing submitted project.
            const project = await store.findProjectById(body.projectId);
            if (!project) {
                res.status(404).json({ error: 'Project not found' });
                return;
            }
            const submission = await store.findSubmission(userId, project.id);
            if (!submission || (submission.status !== 'SUBMITTED' && submission.status !== 'REVIEWED')) {
                res.status(400).json({
                    error: 'Finish and submit this project on the Projects page before requesting peer review.',
                });
                return;
            }
            const existing = await store.listReviewRequests();
            if (existing.some((r) => r.authorId === userId && r.projectId === project.id && r.status === 'OPEN')) {
                res.status(409).json({ error: 'This project is already submitted for peer review.' });
                return;
            }
            projectTitle = project.title;
            projectLink = submission.repoUrl ?? body.projectLink ?? null;
            if (!projectLink) {
                res.status(400).json({
                    error: 'No project link found on your submission. Add a GitHub URL to your project submission first.',
                });
                return;
            }
            category = project.category;
            projectId = project.id;
        } else {
            // Other project — require title + link.
            if (!body.projectTitle || body.projectTitle.trim().length < 3) {
                res.status(400).json({ error: 'Project title is required.' });
                return;
            }
            if (!body.projectLink || !LINK_RE.test(body.projectLink)) {
                res.status(400).json({
                    error: 'A valid project link (e.g. GitHub URL) is required for projects that aren\u2019t submitted on the Projects page.',
                });
                return;
            }
            projectTitle = body.projectTitle.trim();
            projectLink = body.projectLink.trim();
            category = body.category ?? 'Frontend';
        }

        const created = await store.createReviewRequest({
            authorId: userId,
            projectTitle,
            summary: body.summary ?? '',
            category,
            pointsOffered: body.pointsOffered ?? 50,
            projectLink,
            projectId,
        });

        res.status(201).json({ request: created });
    })
);

// ── Submit a review ───────────────────────────────────────────────────
peerReviewRouter.post(
    '/requests/:id/review',
    validateBody(submitReviewSchema),
    asyncHandler(async (req, res) => {
        const store = getStore();
        const userId = (req as { user?: { id?: number } }).user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }
        const requestId = Number(req.params.id);

        const request = await store.findReviewRequestById(requestId);
        if (!request) {
            res.status(404).json({ error: 'Review request not found' });
            return;
        }
        if (request.authorId === userId) {
            res.status(400).json({ error: 'You cannot review your own submission.' });
            return;
        }
        if (request.status === 'DONE') {
            res.status(409).json({ error: 'This request has already been reviewed.' });
            return;
        }
        const existing = await store.findReviewByRequest(requestId);
        if (existing) {
            res.status(409).json({ error: 'This request already has a review.' });
            return;
        }

        const body = req.body as z.infer<typeof submitReviewSchema>;
        const scoreValues = Object.values(body.scores);
        if (scoreValues.length === 0) {
            res.status(400).json({ error: 'At least one criterion score is required.' });
            return;
        }
        const avgScore = Number(
            (scoreValues.reduce((s, n) => s + n, 0) / scoreValues.length).toFixed(1)
        );

        const review = await store.createReview({
            requestId,
            reviewerId: userId,
            scores: body.scores,
            feedback: body.feedback,
            pointsAwarded: request.pointsOffered,
            avgScore,
        });

        await store.updateReviewRequest(requestId, { status: 'DONE' });
        const totalPoints = await store.addPeerPoints(userId, request.pointsOffered);

        await store.createNotification({
            recipientId: request.authorId,
            type: 'FEEDBACK',
            title: `Review received: ${request.projectTitle}`,
            message: `A peer reviewed your submission and gave ${avgScore}/5.`,
        });

        res.status(201).json({
            review,
            pointsAwarded: request.pointsOffered,
            totalPoints,
        });
    })
);