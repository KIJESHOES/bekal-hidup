const { Sequelize } = require('sequelize');

const logging = process.env.DB_LOGGING === 'true' ? console.log : false;
const useSsl = process.env.DB_SSL === 'true';

const options = {
  dialect: 'postgres',
  logging,

  define: {
    freezeTableName: true,
  },

  pool: {
    max: Number(process.env.DB_POOL_MAX || 2),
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

let sequelize;

if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, options);
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'bekal_hidup',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || '',
    {
      ...options,
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
    }
  );
}

module.exports = sequelize;
