const express = require('express');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { OAuth2Client } = require('google-auth-library');
const { User } = require('../models');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function publicUser(user) {
  const u = user.get ? user.get({ plain: true }) : user;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    avatarUrl: u.avatar_url,
    role: u.role,
    status: u.status,
    gender: u.gender,
    birthDate: u.birth_date,
    maritalStatus: u.marital_status,
    identityNumber: u.identity_number,
    address: u.address,
    city: u.city,
    postalCode: u.postal_code,
    consentMarketing: !!u.consent_marketing,
    profileComplete: !!u.profile_completed_at,
    createdAt: u.created_at,
  };
}

async function passwordLogin(email, password, expectedRole) {
  const user = await User.findOne({ where: { email: String(email).toLowerCase() } });
  if (!user || !user.password_hash) return null;

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return null;

  if (user.status !== 'active') {
    const error = new Error('Akun tidak aktif. Hubungi administrator.');
    error.status = 403;
    throw error;
  }

  if (user.role !== expectedRole) {
    const error = new Error(
      expectedRole === 'admin'
        ? 'Akun ini bukan akun administrator.'
        : 'Akun administrator harus masuk melalui portal admin.'
    );
    error.status = 403;
    throw error;
  }

  return user;
}

// POST /api/auth/register - khusus nasabah.
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password minimal 8 karakter.' });
    }

    const normalizedEmail = String(email).toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar. Silakan login.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: normalizedEmail,
      phone: phone || null,
      password_hash: passwordHash,
      role: 'customer',
      status: 'active',
    });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login - portal nasabah saja.
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    const user = await passwordLogin(email, password, 'customer');
    if (!user) return res.status(401).json({ message: 'Email atau password salah.' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    next(error);
  }
});

// POST /api/auth/admin/login - portal administrator terpisah.
router.post('/admin/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password administrator wajib diisi.' });
    }

    const user = await passwordLogin(email, password, 'admin');
    if (!user) return res.status(401).json({ message: 'Email atau password administrator salah.' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    next(error);
  }
});

// POST /api/auth/google - Google login hanya membuat/masuk sebagai customer.
router.post('/google', async (req, res, next) => {
  const { credential } = req.body || {};
  if (!credential) return res.status(400).json({ message: 'Token Google tidak ditemukan.' });
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({ message: 'GOOGLE_CLIENT_ID belum dikonfigurasi di server.' });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const googleId = payload?.sub;
    const email = payload?.email?.toLowerCase();
    if (!googleId || !email) return res.status(401).json({ message: 'Data akun Google tidak lengkap.' });

    let user = await User.findOne({
      where: { [Op.or]: [{ google_id: googleId }, { email }] },
    });

    if (user?.role === 'admin') {
      return res.status(403).json({ message: 'Akun administrator harus masuk melalui portal admin.' });
    }

    if (!user) {
      user = await User.create({
        name: payload?.name || email,
        email,
        google_id: googleId,
        avatar_url: payload?.picture || null,
        role: 'customer',
        status: 'active',
      });
    } else if (!user.google_id) {
      user.google_id = googleId;
      user.avatar_url = user.avatar_url || payload?.picture || null;
      await user.save();
    }

    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Akun Anda tidak aktif. Hubungi customer service.' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Google auth error:', error.message);
    if (error.name?.includes('Sequelize')) return next(error);
    return res.status(401).json({ message: 'Verifikasi token Google gagal.' });
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.sub);
    if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
