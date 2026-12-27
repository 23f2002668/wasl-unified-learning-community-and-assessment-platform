import type { Request, Response } from 'express';
import { assessmentService, type AssessmentListQuery } from '../services/AssessmentService.ts';
import { parsePositiveIntParam } from '../middlewares/validate.middleware.ts';

export const AssessmentController = {
  async list(req: Request, res: Response) {
    const query = (res.locals.validatedQuery ?? req.query) as AssessmentListQuery;
    const data = await assessmentService.list(query, req.user);
    res.json({ ok: true, ...data });
  },

  async getById(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'assessmentId');
    const assessment = await assessmentService.getById(id, req.user);
    res.json({ ok: true, assessment });
  },

  async create(req: Request, res: Response) {
    const assessment = await assessmentService.create(req.user!, req.body);
    res.status(201).json({ ok: true, assessment });
  },

  async update(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'assessmentId');
    const assessment = await assessmentService.update(id, req.user!, req.body);
    res.json({ ok: true, assessment });
  },

  async remove(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'assessmentId');
    const result = await assessmentService.delete(id, req.user!);
    res.json({ ok: true, ...result });
  },

  async addQuestion(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'assessmentId');
    const question = await assessmentService.addQuestion(id, req.user!, req.body);
    res.status(201).json({ ok: true, question });
  },
};
