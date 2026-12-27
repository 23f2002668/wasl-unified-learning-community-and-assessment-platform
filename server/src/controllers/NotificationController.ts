import type { Request, Response } from 'express';
import { notificationService } from '../services/NotificationService.ts';
import { parsePositiveIntParam } from '../middlewares/validate.middleware.ts';

export const NotificationController = {
  async list(req: Request, res: Response) {
    const items = await notificationService.listForUser(req.user!.id);
    res.json({ ok: true, items });
  },

  async markRead(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'notificationId');
    const notification = await notificationService.markRead(id, req.user!.id);
    res.json({ ok: true, notification });
  },
};
