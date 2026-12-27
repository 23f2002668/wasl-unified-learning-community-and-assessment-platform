import { getStore } from '../db/store.ts';
import type { CandidateStage, JobStatus } from '../db/types.ts';
import type { AuthenticatedUser } from '../middlewares/auth.middleware.ts';
import { AppError } from '../middlewares/error.middleware.ts';

export class HrService {
  async listJobs() {
    const store = getStore();
    const [jobs, candidates] = await Promise.all([store.listJobs(), store.listCandidates()]);
    const counts = new Map<number, number>();
    for (const c of candidates) {
      counts.set(c.jobId, (counts.get(c.jobId) ?? 0) + 1);
    }
    return jobs.map((job) => ({
      ...job,
      applicantCount: counts.get(job.id) ?? 0,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    }));
  }

  async createJob(
    actor: AuthenticatedUser,
    input: {
      title: string;
      department: string;
      location: string;
      employmentType?: string;
      status?: JobStatus;
      description?: string;
    }
  ) {
    const store = getStore();
    const job = await store.createJob({
      ...input,
      ownerId: actor.id,
    });
    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'JOB_CREATED',
      entityType: 'job',
      entityId: String(job.id),
      metadata: { title: job.title },
    });
    return job;
  }

  async listCandidates(stage?: CandidateStage) {
    const store = getStore();
    const [candidates, jobs] = await Promise.all([store.listCandidates(), store.listJobs()]);
    const jobById = new Map(jobs.map((j) => [j.id, j]));
    return candidates
      .filter((c) => !stage || c.stage === stage)
      .map((c) => ({
        ...c,
        jobTitle: jobById.get(c.jobId)?.title ?? 'Open Role',
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      }));
  }

  async updateCandidateStage(
    candidateId: number,
    actor: AuthenticatedUser,
    input: { stage: CandidateStage; notes?: string }
  ) {
    const store = getStore();
    const existing = await store.findCandidateById(candidateId);
    if (!existing) {
      throw new AppError(404, 'Candidate not found.');
    }
    const updated = await store.updateCandidate(candidateId, {
      stage: input.stage,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
    });
    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'CANDIDATE_STAGE_UPDATED',
      entityType: 'candidate',
      entityId: String(candidateId),
      metadata: { from: existing.stage, to: input.stage },
    });
    return updated;
  }
}

export const hrService = new HrService();
