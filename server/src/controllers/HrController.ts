import type { Request, Response } from 'express';
import { getStore } from '../db/store.ts';

type AuthUser = { id: number; role: string; email: string };

function currentUser(req: Request): AuthUser {
  const u = (req as any).user;
  if (!u || typeof u.id !== 'number' || typeof u.role !== 'string') {
    throw new Error('Unauthenticated');
  }
  return { id: u.id, role: u.role, email: u.email ?? '' };
}

function isAdmin(user: AuthUser): boolean {
  return user.role === 'ADMIN';
}

async function visibleJobIds(req: Request): Promise<Set<number> | null> {
  const user = currentUser(req);
  if (isAdmin(user)) return null;
  const store = getStore();
  const jobs = await store.listJobs();
  return new Set(jobs.filter((j) => j.ownerId === user.id).map((j) => j.id));
}

async function visibleCandidateIds(req: Request): Promise<Set<number> | null> {
  const jobIds = await visibleJobIds(req);
  if (jobIds === null) return null;
  const store = getStore();
  const all = await store.listCandidates();
  return new Set(all.filter((c) => jobIds.has(c.jobId)).map((c) => c.id));
}

async function loadOwnedJob(req: Request, res: Response, jobId: number) {
  const store = getStore();
  const user = currentUser(req);
  const job = await store.findJobById(jobId);
  if (!job) {
    res.status(404).json({ error: 'Job not found' });
    return null;
  }
  if (!isAdmin(user) && job.ownerId !== user.id) {
    res.status(403).json({ error: 'You do not have access to this job' });
    return null;
  }
  return job;
}

async function loadOwnedCandidate(req: Request, res: Response, candidateId: number) {
  const store = getStore();
  const user = currentUser(req);
  const candidate = await store.findCandidateById(candidateId);
  if (!candidate) {
    res.status(404).json({ error: 'Candidate not found' });
    return null;
  }
  if (!isAdmin(user)) {
    const job = await store.findJobById(candidate.jobId);
    if (!job || job.ownerId !== user.id) {
      res.status(403).json({ error: 'You do not have access to this candidate' });
      return null;
    }
  }
  return candidate;
}

export const HrController = {
  // ── Jobs ─────────────────────────────────────────────────────────────
  async listJobs(req: Request, res: Response) {
    const store = getStore();
    const all = await store.listJobs();
    const visible = await visibleJobIds(req);
    const jobs = visible === null ? all : all.filter((j) => visible.has(j.id));
    res.json({ jobs });
  },

  async createJob(req: Request, res: Response) {
    const store = getStore();
    const user = currentUser(req);
    const { title, department, location, employmentType, status, description, salary } = req.body;
    const job = await store.createJob({
      title,
      department,
      location,
      employmentType,
      status,
      description,
      salary: salary ?? null,
      ownerId: user.id,
    });
    res.status(201).json({ job });
  },

  async updateJob(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const existing = await loadOwnedJob(req, res, id);
    if (!existing) return;
    const job = await store.updateJob(id, req.body);
    res.json({ job });
  },

  async deleteJob(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const existing = await loadOwnedJob(req, res, id);
    if (!existing) return;

    const candidatesBefore = await store.listCandidates();
    const deletedCandidates = candidatesBefore.filter((c) => c.jobId === id).length;

    const deleted = await store.deleteJob(id);
    if (!deleted) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.json({ ok: true, deletedCandidates });
  },

  // ── Candidates ───────────────────────────────────────────────────────
  async listCandidates(req: Request, res: Response) {
    const store = getStore();
    const all = await store.listCandidates();
    const jobIds = await visibleJobIds(req);
    const candidates = jobIds === null ? all : all.filter((c) => jobIds.has(c.jobId));
    res.json({ candidates });
  },

  async getCandidate(req: Request, res: Response) {
    const id = Number(req.params.id);
    const candidate = await loadOwnedCandidate(req, res, id);
    if (!candidate) return;
    res.json({ candidate });
  },

  async updateCandidateStage(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const existing = await loadOwnedCandidate(req, res, id);
    if (!existing) return;
    const candidate = await store.updateCandidate(id, req.body);
    res.json({ candidate });
  },

  // ── Interviews ───────────────────────────────────────────────────────
  async listInterviews(req: Request, res: Response) {
    const store = getStore();
    const all = await store.listInterviews();
    const candidateIds = await visibleCandidateIds(req);
    const interviews =
        candidateIds === null ? all : all.filter((i) => candidateIds.has(i.candidateId));
    res.json({ interviews });
  },

  async updateInterviewStatus(req: Request, res: Response) {
    const store = getStore();
    const user = currentUser(req);
    const id = Number(req.params.id);

    const interview = await store.findInterviewById(id);
    if (!interview) {
      res.status(404).json({ error: 'Interview not found' });
      return;
    }
    if (!isAdmin(user)) {
      const candidate = await store.findCandidateById(interview.candidateId);
      const job = candidate ? await store.findJobById(candidate.jobId) : null;
      if (!job || job.ownerId !== user.id) {
        res.status(403).json({ error: 'You do not have access to this interview' });
        return;
      }
    }

    const updated = await store.updateInterview(id, req.body);
    res.json({ interview: updated });
  },
};