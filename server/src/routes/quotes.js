const express = require('express');
const { PremiQuote } = require('../models');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { destination, departDate, returnDate, participants } = req.body || {};
    if (!destination) return res.status(400).json({ message: 'Tujuan perjalanan wajib diisi.' });

    const quote = await PremiQuote.create({
      user_id: req.user?.role === 'customer' ? req.user.sub : null,
      destination,
      depart_date: departDate || null,
      return_date: returnDate || null,
      participants: participants || null,
    });
    res.status(201).json({ message: 'Estimasi premi tersimpan.', quoteId: quote.id });
  } catch (error) {
    next(error);
  }
});

router.get('/', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const quotes = await PremiQuote.findAll({ order: [['created_at', 'DESC']], raw: true });
    res.json({ quotes });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
