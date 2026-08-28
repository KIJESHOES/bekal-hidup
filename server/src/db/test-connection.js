const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { sequelize } = require('../models');

(async () => {
  try {
    await sequelize.authenticate();
    const [rows] = await sequelize.query('SELECT current_database() AS database, current_user AS username, version() AS version');
    console.log('PostgreSQL connected.');
    console.log(rows[0]);
  } catch (error) {
    console.error('PostgreSQL connection failed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
