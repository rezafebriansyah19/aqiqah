import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DataTypes, QueryTypes, Sequelize } from 'sequelize';
import { loadConfig } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.resolve(__dirname, '../../migrations');

async function migrationFiles() {
  const entries = await fs.readdir(migrationsDirectory);
  return entries.filter((entry) => entry.endsWith('.js')).sort();
}

function createMigrationSequelize() {
  const config = loadConfig();
  return new Sequelize(config.database.name, config.database.user, config.database.password, {
    host: config.database.host,
    port: config.database.port,
    dialect: 'mysql',
    logging: false,
    timezone: '+00:00',
  });
}

async function ensureMetaTable(sequelize) {
  const [tables] = await sequelize.query("SHOW TABLES LIKE 'SequelizeMeta'");
  if (tables.length > 0) return;

  await sequelize.getQueryInterface().createTable('SequelizeMeta', {
    name: { type: DataTypes.STRING(255), allowNull: false, primaryKey: true },
  });
}

async function appliedMigrations(sequelize) {
  const rows = await sequelize.query('SELECT name FROM `SequelizeMeta` ORDER BY name ASC', { type: QueryTypes.SELECT });
  return new Set(rows.map((row) => row.name));
}

async function runUp() {
  const sequelize = createMigrationSequelize();
  try {
    await sequelize.authenticate();
    await ensureMetaTable(sequelize);
    const applied = await appliedMigrations(sequelize);
    const files = await migrationFiles();
    const queryInterface = sequelize.getQueryInterface();

    for (const file of files) {
      if (applied.has(file)) continue;
      const migration = (await import(pathToFileURL(path.join(migrationsDirectory, file)).href)).default;
      await migration.up(queryInterface, Sequelize);
      await sequelize.query('INSERT INTO `SequelizeMeta` (`name`) VALUES (?)', { replacements: [file] });
      console.log(`Applied migration: ${file}`);
    }

    console.log('Migrations are up to date.');
  } finally {
    await sequelize.close();
  }
}

async function runStatus() {
  const sequelize = createMigrationSequelize();
  try {
    await sequelize.authenticate();
    const [tables] = await sequelize.query("SHOW TABLES LIKE 'SequelizeMeta'");
    if (tables.length === 0) {
      console.log('Migration metadata table is not present; no migrations have been applied.');
      return;
    }

    const applied = await appliedMigrations(sequelize);
    for (const file of await migrationFiles()) console.log(`${applied.has(file) ? 'applied' : 'pending'} ${file}`);
  } finally {
    await sequelize.close();
  }
}

/** Membatalkan SATU migration terakhir. Hanya untuk development; ditolak di production. */
async function runDown() {
  if (loadConfig().nodeEnv === 'production') throw new Error('Migration rollback is disabled in production.');
  const sequelize = createMigrationSequelize();
  try {
    await sequelize.authenticate();
    await ensureMetaTable(sequelize);
    const applied = [...await appliedMigrations(sequelize)].sort();
    const last = applied.at(-1);
    if (!last) {
      console.log('No migration to roll back.');
      return;
    }
    const migration = (await import(pathToFileURL(path.join(migrationsDirectory, last)).href)).default;
    await migration.down(sequelize.getQueryInterface(), Sequelize);
    await sequelize.query('DELETE FROM `SequelizeMeta` WHERE `name` = ?', { replacements: [last] });
    console.log(`Rolled back migration: ${last}`);
  } finally {
    await sequelize.close();
  }
}

const command = process.argv[2] || 'status';
if (command === 'up') await runUp();
else if (command === 'down') await runDown();
else if (command === 'status') await runStatus();
else throw new Error(`Unsupported migration command: ${command}`);
