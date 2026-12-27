import type { Request, Response } from 'express';
import { adminService } from '../services/AdminService.ts';
import { parsePositiveIntParam } from '../middlewares/validate.middleware.ts';

export const AdminController = {
  async listUsers(_req: Request, res: Response) {
    const items = await adminService.listUsers();
    res.json({ ok: true, items });
  },

  async updateUserRole(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'userId');
    const user = await adminService.updateUserRole(id, req.body.role, req.user!);
    res.json({ ok: true, user });
  },

  async updateUserStatus(req: Request, res: Response) {
    const id = parsePositiveIntParam(String(req.params.id), 'userId');
    const user = await adminService.updateUserStatus(id, req.body.status, req.user!);
    res.json({ ok: true, user });
  },

  async listAuditLogs(req: Request, res: Response) {
    const limit = Number(req.query.limit || 100);
    const items = await adminService.listAuditLogs(Number.isFinite(limit) ? limit : 100);
    res.json({ ok: true, items });
  },

  async getAnalytics(_req: Request, res: Response) {
    const analytics = await adminService.getAnalytics();
    res.json({ ok: true, analytics });
  },
};
