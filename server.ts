import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { Server as SocketIOServer } from 'socket.io';
import { getEnv } from './backend/src/config/env.ts';
import { createModuleLogger } from './backend/src/config/logger.ts';
import { getSharedDatabase } from './backend/src/database/connection.ts';
import { migrateUp } from './backend/src/database/migrator.ts';
import { seedDevelopmentData } from './backend/src/database/seed.ts';
import { sharedCampaignQueue } from './backend/src/queues/campaign.queue.ts';
import { verifySessionToken } from './backend/src/middleware/tenantContext.ts';
import { createBackendApp } from './backend/src/app.ts';

const log = createModuleLogger('server');

async function startServer(): Promise<void> {
  const env = getEnv();
  const db = getSharedDatabase();

  // Initialize PostgreSQL schema, RLS policies, partitions, and indexes
  await migrateUp(db);
  if (env.NODE_ENV !== 'production') {
    await seedDevelopmentData(db);
  }

  let io: SocketIOServer | null = null;

  const { app } = createBackendApp({
    db,
    queue: sharedCampaignQueue,
    realtime: {
      emitToTenant(tenantId: string, event: string, payload: unknown) {
        io?.to(`tenant:${tenantId}`).emit(event, payload);
      },
    },
  });

  const httpServer = http.createServer(app);

  // Attach Socket.IO on same port with authenticated tenant room isolation
  const allowedOrigins = env.CORS_ALLOWED_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (env.APP_URL && !allowedOrigins.includes(env.APP_URL)) {
    allowedOrigins.push(env.APP_URL);
  }

  io = new SocketIOServer(httpServer, {
    path: '/socket.io',
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token =
      typeof socket.handshake.auth?.token === 'string'
        ? socket.handshake.auth.token
        : undefined;
    if (!token) {
      next(new Error('Unauthorized Socket.IO connection'));
      return;
    }
    try {
      const session = verifySessionToken(token);
      socket.data.auth = session;
      next();
    } catch {
      next(new Error('Invalid Socket.IO auth token'));
    }
  });

  io.on('connection', (socket) => {
    const auth = socket.data.auth as { tenantId: string; userId: string } | undefined;
    if (auth) {
      socket.join(`tenant:${auth.tenantId}`);
      log.info({ tenantId: auth.tenantId, socketId: socket.id }, 'Socket joined tenant room');
    }
  });

  // Mount Vite middleware in development or static dist in production
  if (env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(env.PORT, '0.0.0.0', () => {
    log.info(
      { port: env.PORT, env: env.NODE_ENV, graphApiVersion: env.META_GRAPH_API_VERSION },
      `PulseWA Cloud full-stack server listening on port ${env.PORT}`,
    );
  });
}

startServer().catch((err) => {
  log.fatal({ err }, 'Fatal error starting PulseWA Cloud server');
  process.exit(1);
});
