const express = require('express');
const { Claim, Activity, User } = require('../models');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { policyNumber, fullName, email, phone, claimType, incidentDate, description } = req.body || {};
    if (!policyNumber || !fullName || !email || !phone || !claimType || !incidentDate || !description) {
      return res.status(400).json({ message: 'Semua kolom formulir klaim wajib diisi.' });
    }
    if (String(description).length < 20) {
      return res.status(400).json({ message: 'Kronologi kejadian minimal 20 karakter.' });
    }

    const userId = req.user?.role === 'customer' ? req.user.sub : null;
    const claim = await Claim.create({
      user_id: userId,
      policy_number: policyNumber,
      full_name: fullName,
      email,
      phone,
      claim_type: claimType,
      incident_date: incidentDate,
      description,
      status: 'baru',
    });

    await Activity.create({
      entity_type: 'claim',
      entity_id: claim.id,
      note: 'Klaim diajukan oleh nasabah.',
      created_by: userId,
    });

    res.status(201).json({ message: 'Klaim berhasil diajukan.', claimId: claim.id });
  } catch (error) {
    next(error);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = req.user.role === 'customer' ? { user_id: req.user.sub } : {};
    if (req.user.role === 'admin' && status) where.status = status;

    const claims = await Claim.findAll({ where, order: [['created_at', 'DESC']], raw: true });
    res.json({ claims });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const claim = await Claim.findByPk(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Klaim tidak ditemukan.' });
    if (req.user.role === 'customer' && claim.user_id !== req.user.sub) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke klaim ini.' });
    }

    const activities = await Activity.findAll({
      where: { entity_type: 'claim', entity_id: req.params.id },
      include: [{ model: User, as: 'creator', attributes: ['name'] }],
      order: [['created_at', 'DESC']],
    });
    const activityRows = activities.map((item) => {
      const a = item.get({ plain: true });
      return { ...a, created_by_name: a.creator?.name || null, creator: undefined };
    });

    res.json({ claim: claim.get({ plain: true }), activities: activityRows });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { status, note } = req.body || {};
    const allowed = ['baru', 'diverifikasi', 'diproses', 'disetujui', 'ditolak', 'selesai'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Status tidak valid.' });

    const claim = await Claim.findByPk(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Klaim tidak ditemukan.' });
    claim.status = status;
    await claim.save();

    await Activity.create({
      entity_type: 'claim',
      entity_id: claim.id,
      note: note || `Status diubah menjadi "${status}".`,
      created_by: req.user.sub,
    });
    res.json({ message: 'Status klaim diperbarui.' });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/assign', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { assignedTo } = req.body || {};
    if (assignedTo) {
      const admin = await User.findOne({ where: { id: assignedTo, role: 'admin' } });
      if (!admin) return res.status(400).json({ message: 'Administrator tujuan tidak valid.' });
    }

    const [changed] = await Claim.update(
      { assigned_to: assignedTo || null },
      { where: { id: req.params.id } }
    );
    if (!changed) return res.status(404).json({ message: 'Klaim tidak ditemukan.' });
    res.json({ message: 'Penanggung jawab klaim diperbarui.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
