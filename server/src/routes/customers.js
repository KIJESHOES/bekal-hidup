const express = require('express');
const { Op } = require('sequelize');
const { User, Beneficiary, Policy, Claim } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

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
    profileComplete: !!u.profile_completed_at,
    createdAt: u.created_at,
  };
}

router.get('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { q, status } = req.query;
    const where = { role: 'customer' };
    if (status) where.status = status;
    if (q) {
      where[Op.or] = ['name', 'email', 'phone'].map((field) => ({
        [field]: { [Op.iLike]: `%${q}%` },
      }));
    }

    const rows = await User.findAll({ where, order: [['created_at', 'DESC']] });
    res.json({ customers: rows.map(publicUser) });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (req.user.role === 'customer' && req.user.sub !== id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke data ini.' });
    }

    const user = await User.findOne({ where: { id, role: 'customer' } });
    if (!user) return res.status(404).json({ message: 'Nasabah tidak ditemukan.' });

    const [policies, claims, beneficiaries] = await Promise.all([
      Policy.findAll({ where: { user_id: id }, order: [['created_at', 'DESC']], raw: true }),
      Claim.findAll({ where: { user_id: id }, order: [['created_at', 'DESC']], raw: true }),
      Beneficiary.findAll({ where: { user_id: id }, order: [['created_at', 'ASC']], raw: true }),
    ]);

    res.json({ customer: publicUser(user), policies, claims, beneficiaries });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid.' });
    }

    const [changed] = await User.update({ status }, { where: { id: req.params.id, role: 'customer' } });
    if (!changed) return res.status(404).json({ message: 'Nasabah tidak ditemukan.' });
    res.json({ message: 'Status nasabah diperbarui.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
