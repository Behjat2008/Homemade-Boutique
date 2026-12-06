import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import authRoutes from './server/routes/auth.ts';
import communityRoutes from './server/routes/community.ts';
import customOrderRoutes from './server/routes/customOrders.ts';
import orderRoutes from './server/routes/orders.ts';
import productRoutes from './server/routes/products.ts';
import {getDbStatus, initStore} from './server/db.ts';

async function startServer() {
  // Initialize persistent store on boot (Neon Postgres if DATABASE_URL is set, else local JSON)
  await initStore();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '1mb'}));

  app.get('/health', (_req, res) => {
    res.status(200).json({ok: true, service: 'gulabidupatta-api'});
  });

  app.get('/api/health', (_req, res) => {
    const db = getDbStatus();
    res.json({
      ok: true,
      service: 'gulabidupatta-api',
      storage: db.mode,
      ...(db.warning ? {dbWarning: db.warning} : {}),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', productRoutes);
  app.use('/api', orderRoutes);
  app.use('/api', customOrderRoutes);
  app.use('/api', communityRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API route not found.'});
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GulabiDupatta server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
