import cors from '@fastify/cors';
import Fastify from 'fastify';
import { dataRoutes } from './routes/data.js';
import {getDb} from "./db/client.js"

const PORT = 3001;

async function buildServer() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: true,
  });

  await app.register(dataRoutes);

  app.get('/health', async () => ({ ok: true }));

  return app;
}

async function start() {
  try {
    getDb();
  } catch (error) {
    console.error('[orca-server] Failed to initialize SQLite connection:', error);
    process.exit(1);
  }

  const app = await buildServer();
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void start();

