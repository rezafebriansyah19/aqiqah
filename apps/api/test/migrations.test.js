import { describe, expect, it, vi } from 'vitest';
import migration from '../migrations/20261125000000-create-system-metadata.js';

describe('foundation migration contract', () => {
  it('creates system_metadata with a string primary key and timestamps', async () => {
    const createTable = vi.fn(async () => undefined);
    const Sequelize = {
      STRING: vi.fn(() => 'STRING'),
      TEXT: vi.fn(() => 'TEXT'),
      DATE: vi.fn(() => 'DATE'),
      fn: vi.fn(() => 'NOW()'),
    };

    await migration.up({ createTable }, Sequelize);

    expect(createTable).toHaveBeenCalledWith('system_metadata', expect.objectContaining({
      key: expect.objectContaining({ allowNull: false, primaryKey: true }),
      created_at: expect.objectContaining({ allowNull: false }),
      updated_at: expect.objectContaining({ allowNull: false }),
    }));
  });
});
