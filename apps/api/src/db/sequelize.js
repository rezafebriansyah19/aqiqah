import { Sequelize } from 'sequelize';

function createSequelize(config, options = {}) {
  return new Sequelize(config.database.name, config.database.user, config.database.password, {
    host: config.database.host,
    port: config.database.port,
    dialect: 'mysql',
    logging: options.logging || false,
    timezone: '+00:00',
    define: {
      underscored: true,
      freezeTableName: true,
    },
  });
}

export { createSequelize };
