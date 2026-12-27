import 'reflect-metadata';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { env } from './server/src/config/env.ts';
import { initializePostgresIfConfigured } from './server/src/config/dataSource.ts';
import { configurePostgresStore, getStore } from './server/src/db/store.ts';
import { seedDatabase } from './server/src/db/seed.ts';
import { createApp } from './server/src/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  // Initialize PostgreSQL via TypeORM entities when DB env vars are supplied
  if (env.isPostgresConfigured()) {
    try {
      const ds = await initializePostgresIfConfigured();
      if (ds) {
        configurePostgresStore(ds);
        console.log('[WASL Server] Connected to PostgreSQL via TypeORM');
      }
    } catch (error) {
      console.error(
        '[WASL Server] PostgreSQL connection failed; falling back to in-memory store for availability:',
        error instanceof Error ? error.message : error
      );
    }
  } else {
    console.log(
      '[WASL Server] No PostgreSQL env vars detected; running with relational in-memory store'
    );
  }

  await seedDatabase(getStore());

  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: path.resolve(__dirname, 'client'),   // ← ADD THIS LINE
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // When HMR is disabled in middleware mode, neutralize Vite's automatic WebSocket
    // connection attempt inside /@vite/client while preserving all CSS/style helper exports.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const code = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled in middleware mode */'
        );
        res.setHeader('Content-Type', 'application/javascript');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(code);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.log(
      `[WASL Server] Listening on http://0.0.0.0:${env.port} (storage=${getStore().engine})`
    );
  });
}

bootstrap().catch((error) => {
  console.error('[WASL Server] Fatal startup error:', error);
  process.exit(1);
});
