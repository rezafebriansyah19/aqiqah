import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config/env.js';

const validEnv = {
  DATABASE_NAME: 'aqiqah',
  DATABASE_USER: 'aqiqah_app',
  DATABASE_PASSWORD: 'local-test-only',
};

describe('environment validation', () => {
  it('uses aqiqah as the database name and rejects other names', () => {
    expect(loadConfig(validEnv).database.name).toBe('aqiqah');
    expect(() => loadConfig({ ...validEnv, DATABASE_NAME: 'other' })).toThrow('DATABASE_NAME must remain aqiqah');
  });

  it('requires a cookie signing secret in production', () => {
    expect(() => loadConfig({ ...validEnv, NODE_ENV: 'production' })).toThrow('AUTH_COOKIE_SECRET is required');
    expect(loadConfig({ ...validEnv, NODE_ENV: 'production', AUTH_COOKIE_SECRET: 'unique-secret' }).nodeEnv).toBe('production');
  });
});
