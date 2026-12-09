import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DataTypes, QueryTypes, Sequelize } from 'sequelize';
import { loadConfig } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedersDirectory = path.resolve(__dirname, '../../seeders');

const config = loadConfig();
const sequelize = new Sequelize(config.database.name, config.database.user, config.database.password, {
  host: config.database.host,
  port: config.database.port,
  dialect: 'mysql',
  logging: false,
  timezone: '+00:00',
});

/**
 * Seeder dicatat di tabel `SequelizeData` sehingga setiap seeder hanya berjalan sekali
 * dan tidak pernah menimpa data yang sudah diubah melalui admin dashboard.
 */
async function ensureSeedTable() {
  const [tables] = await sequelize.query("SHOW TABLES LIKE 'SequelizeData'");
  if (tables.length > 0) return;
  await sequelize.getQueryInterface().createTable('SequelizeData', {
    name: { type: DataTypes.STRING(255), allowNull: false, primaryKey: true },
  });
}

try {
  await sequelize.authenticate();
  await ensureSeedTable();
  const queryInterface = sequelize.getQueryInterface();
  const done = new Set((await sequelize.query('SELECT name FROM `SequelizeData`', { type: QueryTypes.SELECT })).map((row) => row.name));
  const files = (await fs.readdir(seedersDirectory)).filter((entry) => entry.endsWith('.js')).sort();

  for (const file of files) {
    if (done.has(file)) continue;
    const seed = (await import(pathToFileURL(path.join(seedersDirectory, file)).href)).default;
    await seed.up(queryInterface, Sequelize, { config });
    await sequelize.query('INSERT INTO `SequelizeData` (`name`) VALUES (?)', { replacements: [file] });
    console.log(`Applied seed: ${file}`);
  }
  console.log('Seeds are up to date.');
} finally {
  await sequelize.close();
}
