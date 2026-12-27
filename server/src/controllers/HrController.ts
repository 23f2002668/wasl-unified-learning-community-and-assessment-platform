import type { Request, Response } from 'express';
import { hrService } from '../services/HrService.ts';
import type { CandidateStage } from '../db/types.ts';
import { parsePositiveIntParam } from '../middlewares/validate.middleware.ts';

export const HrController = {
  async listJobs(_req: Request, res: Response) {
    const items = await hrService.listJobs();
    res.json({ ok: true, items });
  },

  async createJob(req: Request, res: Response) {
    const job = await hrService.createJob(req.user!, req.body);
    res.status(201).json({ ok: true, job });
  },

  async listCandidates(req: Request, res: Response) {
    const stage = typeof req.query.stage === 'string' ? (req.query.stage as CandidateStage) : undefined;
    const items = await hrService.listCandidates(stage);
    res.json({ ok: true, items });
  },

  async updateCandidateStage(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'candidateId');
    const candidate = await hrService.updateCandidateStage(id, req.user!, req.body);
    res.json({ ok: true, candidate });
  },
};
