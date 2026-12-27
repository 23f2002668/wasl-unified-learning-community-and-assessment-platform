import express from 'express';
import { env } from './config/env.ts';
import { apiRouter } from './routes/index.ts';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.ts';

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return false;
  if (env.appUrl && origin === env.appUrl) return true;
  if (env.corsOrigins.includes(origin)) return true;
  try {
    const parsed = new URL(origin);
    if (
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
      (parsed.protocol === 'http:' || parsed.protocol === 'https:')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers (avoid X-Frame-Options so iframe preview continues working)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    next();
  });

  // Strict origin allowlist CORS (no wildcard origin on authenticated APIs)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isAllowedOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '256kb' }));

  // Mount REST API
  app.use('/api', apiRouter);

  // API-scoped 404 handler (non-API paths fall through to Vite / SPA static handler)
  app.use('/api', notFoundHandler);

  // Global sanitized error handler
  app.use(errorHandler);

  return app;
}
