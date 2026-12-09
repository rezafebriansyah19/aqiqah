import { loadConfig } from '../src/config/env.js';

function migrationConfig() {
  const config = loadConfig();
  return {
    username: config.database.user,
    password: config.database.password,
    database: config.database.name,
    host: config.database.host,
    port: config.database.port,
    dialect: 'mysql',
    logging: false,
  };
}

export default {
  development: migrationConfig(),
  test: migrationConfig(),
  production: migrationConfig(),
};
