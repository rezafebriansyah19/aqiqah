import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.js';
import { loadConfig } from './config/env.js';
import { createSequelize } from './db/sequelize.js';
import { defineModels } from './models/index.js';

async function start() {
  const config = loadConfig();
  const database = createSequelize(config);
  const models = defineModels(database);
  const app = buildApp({ config, database, models });

  try {
    await database.authenticate();
    await app.listen({ host: config.host, port: config.port });
    app.log.info({ host: config.host, port: config.port }, 'API server started');

    const shutdown = async (signal) => {
      app.log.info({ signal }, 'Shutting down API server');
      await app.close();
      await database.close();
    };

    process.once('SIGINT', () => shutdown('SIGINT').catch((error) => app.log.error({ err: error }, 'shutdown failed')));
    process.once('SIGTERM', () => shutdown('SIGTERM').catch((error) => app.log.error({ err: error }, 'shutdown failed')));
  } catch (error) {
    app.log.error({ err: error }, 'API server failed to start');
    await app.close();
    await database.close();
    process.exitCode = 1;
  }
}

// Bandingkan path absolut yang sudah dinormalisasi agar berfungsi di Windows maupun Linux.
const isEntryPoint = process.argv[1]
  && path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
if (isEntryPoint) start();

export { start };
