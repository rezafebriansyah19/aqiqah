import { API_PREFIX } from '@lets-klik/shared';
import { createHealthController } from './controller.js';
import { createHealthRepository } from './repository.js';
import { createHealthService } from './service.js';

export function registerHealthRoutes(app, { database }) {
  const repository = createHealthRepository(database);
  const service = createHealthService(repository);
  const controller = createHealthController(service);

  app.register(async (health) => {
    health.get('/health/live', {
      schema: {
        querystring: { type: 'object', properties: {}, additionalProperties: false },
        response: {
          200: {
            type: 'object',
            required: ['status', 'service'],
            properties: {
              status: { type: 'string' },
              service: { type: 'string' },
            },
          },
        },
      },
    }, controller.getLive);

    health.get('/health/ready', {
      schema: {
        querystring: { type: 'object', properties: {}, additionalProperties: false },
        response: {
          200: {
            type: 'object',
            required: ['status', 'service', 'database'],
            properties: {
              status: { type: 'string' },
              service: { type: 'string' },
              database: { type: 'string' },
            },
          },
          503: {
            type: 'object',
            required: ['status', 'service', 'database'],
            properties: {
              status: { type: 'string' },
              service: { type: 'string' },
              database: { type: 'string' },
            },
          },
        },
      },
    }, controller.getReady);
  }, { prefix: API_PREFIX });
}
