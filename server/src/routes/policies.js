const express = require('express');
const { Policy, User } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const where = req.user.role === 'customer' ? { user_id: req.user.sub } : {};
    const policies = await Policy.findAll({
      where,
      include: [{ model: User, as: 'customer', attributes: ['name', 'email'] }],
      order: [['created_at', 'DESC']],
    });

    const rows = policies.map((item) => {
      const p = item.get({ plain: true });
      return {
        ...p,
        customer_name: p.customer?.name,
        customer_email: p.customer?.email,
        customer: undefined,
      };
    });
    res.json({ policies: rows });
  } catch (error) {
    next(error);
  }
});

// Pembuatan polis manual hanya untuk admin. Pembelian nasabah harus melalui /api/payments/create.
router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { productSlug, productName, pricePaid, destination, startDate, endDate } = req.body || {};
    if (!productSlug || !productName || !pricePaid) {
      return res.status(400).json({ message: 'Data produk tidak lengkap.' });
    }

    const policy = await Policy.create({
      user_id: req.user.sub,
      product_slug: productSlug,
      product_name: productName,
      price_paid: pricePaid,
      destination: destination || null,
      start_date: startDate || null,
      end_date: endDate || null,
      status: 'active',
    });
    res.status(201).json({ policy: policy.get({ plain: true }) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['pending', 'active', 'expired', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid.' });
    }

    const [changed] = await Policy.update({ status }, { where: { id: req.params.id } });
    if (!changed) return res.status(404).json({ message: 'Polis tidak ditemukan.' });
    res.json({ message: 'Status polis diperbarui.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
