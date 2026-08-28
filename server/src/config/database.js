const { Sequelize } = require('sequelize');

const parsedPoolMax = Number.parseInt(
  process.env.DB_POOL_MAX || '2',
  10
);

const poolMax =
  Number.isInteger(parsedPoolMax) && parsedPoolMax > 0
    ? parsedPoolMax
    : 2;

const useSsl = process.env.DB_SSL === 'true';

const options = {
  dialect: 'postgres',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,

  pool: {
    max: poolMax,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },

  dialectOptions: useSsl
    ? {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    }
    : {},
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, options)
  : new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      ...options,
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
    }
  );

module.exports = sequelize;