const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { sequelize } = require('../models');

async function reset() {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
  console.log('Database development berhasil di-reset.');
}

reset()
  .catch((error) => {
    console.error('Reset database gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
