const express = require('express');
const { Contact } = require('../models');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
    }
    if (String(message).length < 10) {
      return res.status(400).json({ message: 'Pesan minimal 10 karakter.' });
    }

    const contact = await Contact.create({
      user_id: req.user?.role === 'customer' ? req.user.sub : null,
      name,
      email,
      subject,
      message,
      status: 'baru',
    });
    res.status(201).json({ message: 'Pesan berhasil dikirim.', contactId: contact.id });
  } catch (error) {
    next(error);
  }
});

router.get('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const where = req.query.status ? { status: req.query.status } : {};
    const contacts = await Contact.findAll({ where, order: [['created_at', 'DESC']], raw: true });
    res.json({ contacts });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['baru', 'ditindaklanjuti', 'selesai'].includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid.' });
    }

    const [changed] = await Contact.update({ status }, { where: { id: req.params.id } });
    if (!changed) return res.status(404).json({ message: 'Pesan tidak ditemukan.' });
    res.json({ message: 'Status lead diperbarui.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
