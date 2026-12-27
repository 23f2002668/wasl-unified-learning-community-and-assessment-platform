import type { Request, Response } from 'express';
import { categoryService } from '../services/CategoryService.ts';

export const CategoryController = {
  async list(_req: Request, res: Response) {
    const items = await categoryService.list();
    res.json({ ok: true, items });
  },

  async create(req: Request, res: Response) {
    const category = await categoryService.create(req.user!, req.body);
    res.status(201).json({ ok: true, category });
  },
};
