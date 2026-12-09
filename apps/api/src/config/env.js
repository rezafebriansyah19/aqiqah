import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiRoot = path.resolve(__dirname, '../..');
dotenv.config({ path: path.resolve(apiRoot, '../../.env'), quiet: true });

function required(value, name) {
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function integer(value, name, fallback) {
  const parsed = Number.parseInt(value ?? fallback, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) throw new Error(`${name} must be a positive integer`);
  return parsed;
}

function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';
  const config = {
    nodeEnv,
    isProduction,
    host: env.API_HOST || '127.0.0.1',
    port: integer(env.API_PORT, 'API_PORT', '4000'),
    logLevel: env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
    webOrigins: (env.WEB_ORIGIN || 'http://localhost:3000').split(',').map((origin) => origin.trim()).filter(Boolean),
    authSecret: env.AUTH_COOKIE_SECRET || (isProduction ? '' : 'development-only-insecure-secret-change-me'),
    uploadDir: path.resolve(apiRoot, env.UPLOAD_DIR || 'uploads'),
    privateStorageDir: path.resolve(apiRoot, env.PRIVATE_STORAGE_DIR || 'storage'),
    maxUploadBytes: integer(env.MAX_UPLOAD_BYTES, 'MAX_UPLOAD_BYTES', String(5 * 1024 * 1024)),
    adminSeed: {
      name: env.ADMIN_SEED_NAME || 'Super Admin',
      email: env.ADMIN_SEED_EMAIL || '',
      password: env.ADMIN_SEED_PASSWORD || '',
    },
    database: {
      host: env.DATABASE_HOST || '127.0.0.1',
      port: integer(env.DATABASE_PORT, 'DATABASE_PORT', '3306'),
      name: required(env.DATABASE_NAME || 'aqiqah', 'DATABASE_NAME'),
      user: required(env.DATABASE_USER || 'aqiqah_app', 'DATABASE_USER'),
      password: required(env.DATABASE_PASSWORD, 'DATABASE_PASSWORD'),
    },
  };

  if (config.database.name !== 'aqiqah') {
    throw new Error('DATABASE_NAME must remain aqiqah');
  }

  if (isProduction) required(env.AUTH_COOKIE_SECRET, 'AUTH_COOKIE_SECRET');

  return Object.freeze(config);
}

export { loadConfig };
