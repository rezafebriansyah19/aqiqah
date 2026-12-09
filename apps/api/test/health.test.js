import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';

const config = { logLevel: 'silent' };
const database = {
  authenticate: async () => undefined,
};
const app = buildApp({ config, database, logger: false });

beforeAll(async () => app.ready());
afterAll(async () => app.close());

describe('foundation health endpoints', () => {
  it('reports process liveness without database access', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/v1/health/live' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok', service: 'api' });
  });

  it('reports database readiness', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/v1/health/ready' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok', service: 'api', database: 'ok' });
  });

  it('returns a stable error envelope for unknown routes', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/v1/missing' });
    const body = response.json();

    expect(response.statusCode).toBe(404);
    expect(body.error.code).toBe('NOT_FOUND');
    expect(body.error.requestId).toBeTruthy();
  });

  it('rejects unexpected health query parameters', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/v1/health/live?unexpected=true' });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('VALIDATION_ERROR');
  });
});
