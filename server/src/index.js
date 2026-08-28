const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./db');

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const policyRoutes = require('./routes/policies');
const claimRoutes = require('./routes/claims');
const contactRoutes = require('./routes/contacts');
const quoteRoutes = require('./routes/quotes');
const dashboardRoutes = require('./routes/dashboard');
const paymentRoutes = require('./routes/payments');
const accountRoutes = require('./routes/account');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((v) => v.trim()) : '*',
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'bekal-hidup-server', orm: 'sequelize', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/account', accountRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Rute tidak ditemukan: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
});

async function start() {
  try {
    await initDatabase();

    app.listen(PORT, () => {
      console.log(`Bekal Hidup API berjalan di http://localhost:${PORT}`);
      console.log('Database ORM: Sequelize + PostgreSQL');
    });
  } catch (error) {
    console.error('Gagal menginisialisasi database:', error);
    process.exit(1);
  }
}

// Hanya menjalankan listen() ketika dipanggil langsung.
// Netlify Function hanya akan meng-import app.
if (require.main === module) {
  start();
}

module.exports = {
  app,
};
