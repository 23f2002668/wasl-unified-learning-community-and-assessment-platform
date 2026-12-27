import { Router } from 'express';
import { getStore } from '../db/store.ts';
import { cache } from '../config/cache.ts';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const store = getStore();
  res.json({
    ok: true,
    service: 'wasl-express-api',
    storage: store.engine,
    cache: cache.mode,
    timestamp: new Date().toISOString(),
  });
});
