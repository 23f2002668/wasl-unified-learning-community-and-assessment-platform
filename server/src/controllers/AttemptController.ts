import type { Request, Response } from 'express';
import { attemptService } from '../services/AttemptService.ts';
import { parsePositiveIntParam } from '../middlewares/validate.middleware.ts';

export const AttemptController = {
  async start(req: Request, res: Response) {
    const assessmentId = parsePositiveIntParam(String(req.params.id), 'assessmentId');
    const attempt = await attemptService.startAttempt(assessmentId, req.user!);
    res.status(201).json({ ok: true, attempt });
  },

  async submit(req: Request, res: Response) {
    const attemptId = parsePositiveIntParam(String(req.params.attemptId), 'attemptId');
    const result = await attemptService.submitAttempt(attemptId, req.user!, req.body.answers);
    res.json({ ok: true, ...result });
  },

  async myAttempts(req: Request, res: Response) {
    const attempts = await attemptService.listMyAttempts(req.user!.id);
    res.json({ ok: true, items: attempts });
  },

  async listByAssessment(req: Request, res: Response) {
    const assessmentId = parsePositiveIntParam(String(req.params.id), 'assessmentId');
    const attempts = await attemptService.listAssessmentAttempts(assessmentId, req.user!);
    res.json({ ok: true, items: attempts });
  },
};
