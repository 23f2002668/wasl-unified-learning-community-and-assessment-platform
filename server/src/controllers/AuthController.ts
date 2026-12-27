import type { Request, Response } from 'express';
import { authService } from '../services/AuthService.ts';

export const AuthController = {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    res.status(201).json({ ok: true, ...result });
  },

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    res.json({ ok: true, ...result });
  },

  async me(req: Request, res: Response) {
    const user = await authService.getCurrentUser(req.user!.id);
    res.json({ ok: true, user });
  },

  async updateProfile(req: Request, res: Response) {
    const user = await authService.updateProfile(req.user!.id, req.body);
    res.json({ ok: true, user });
  },
};
