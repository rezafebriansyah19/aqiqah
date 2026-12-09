import fs from 'node:fs';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { API_PREFIX } from '@lets-klik/shared';
import { registerHealthRoutes } from './modules/health/route.js';
import { registerPublicRoutes } from './modules/public/route.js';
import { registerOrderRoutes } from './modules/orders/route.js';
import { registerPaymentRoutes } from './modules/payments/route.js';
import { registerAdminRoutes } from './modules/admin/route.js';
import { createAuth, ADMIN_COOKIE } from './middlewares/auth.js';

function buildLogger(config, logger) {
  if (logger === false) return false;
  if (logger) return logger;
  return {
    level: config.logLevel,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        '*.password',
        '*.token',
        '*.proof',
        '*.evidence',
      ],
      censor: '[REDACTED]',
    },
  };
}

function buildApp({ config, database, models, logger } = {}) {
  const cfg = config || { logLevel: 'info', webOrigins: [], authSecret: 'test-secret', maxUploadBytes: 5 * 1024 * 1024 };
  const app = Fastify({
    logger: buildLogger(cfg, logger),
    trustProxy: true,
    bodyLimit: 1024 * 1024,
    ajv: { customOptions: { removeAdditional: false, coerceTypes: true, useDefaults: true, allErrors: false } },
  });

  app.setErrorHandler((error, request, reply) => {
    const isValidation = Boolean(error.validation);
    const statusCode = isValidation ? 400 : error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
    let code = error.code && typeof error.code === 'string' && !error.code.startsWith('FST_') ? error.code : null;
    if (isValidation) code = 'VALIDATION_ERROR';
    if (!code) code = statusCode === 404 ? 'NOT_FOUND' : statusCode === 429 ? 'RATE_LIMITED' : statusCode >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST';
    if (error.code === 'FST_REQ_FILE_TOO_LARGE') code = 'FILE_TOO_LARGE';

    if (statusCode >= 500) request.log.error({ err: error }, 'request failed');

    reply.code(statusCode).send({
      error: {
        code,
        message: statusCode >= 500 ? 'Terjadi kesalahan pada server.' : error.message,
        requestId: request.id,
        ...(isValidation ? { details: error.validation } : {}),
        ...(error.details ? { details: error.details } : {}),
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found.',
        requestId: request.id,
      },
    });
  });

  app.register(helmet, { crossOriginResourcePolicy: { policy: 'cross-origin' } });
  app.register(cors, {
    origin: cfg.webOrigins?.length ? cfg.webOrigins : false,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  });
  app.register(cookie);
  app.register(jwt, {
    secret: cfg.authSecret || 'test-secret',
    cookie: { cookieName: ADMIN_COOKIE, signed: false },
    sign: { expiresIn: '8h' },
  });
  app.register(rateLimit, { global: true, max: 300, timeWindow: '1 minute' });
  app.register(multipart, {
    limits: { fileSize: cfg.maxUploadBytes, files: 1, fields: 10, fieldSize: 2000 },
  });

  if (cfg.uploadDir) {
    fs.mkdirSync(cfg.uploadDir, { recursive: true });
    app.register(fastifyStatic, {
      root: cfg.uploadDir,
      prefix: '/uploads/',
      decorateReply: false,
      index: false,
      dotfiles: 'deny',
      maxAge: '7d',
      immutable: true,
    });
  }

  registerHealthRoutes(app, { database });

  if (models) {
    const ctx = { config: cfg, sequelize: database, models, auth: createAuth({ models }) };
    app.register(async (api) => {
      registerPublicRoutes(api, ctx);
      registerOrderRoutes(api, ctx);
      registerPaymentRoutes(api, ctx);
      api.register(async (admin) => registerAdminRoutes(admin, ctx), { prefix: '/admin' });
    }, { prefix: API_PREFIX });
  }

  return app;
}

export { buildApp };
