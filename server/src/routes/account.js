const express = require('express');
const bcrypt = require('bcryptjs');
const { User, Beneficiary, sequelize } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getMissingProfileFields, isProfileComplete } = require('../utils/profile');

const router = express.Router();

function toProfile(user, beneficiaries = []) {
  const plain = user.get ? user.get({ plain: true }) : user;
  const missingFields = getMissingProfileFields(plain, beneficiaries.length);
  return {
    id: plain.id,
    name: plain.name,
    email: plain.email,
    phone: plain.phone,
    avatarUrl: plain.avatar_url,
    gender: plain.gender,
    birthDate: plain.birth_date,
    maritalStatus: plain.marital_status,
    identityNumber: plain.identity_number,
    address: plain.address,
    city: plain.city,
    postalCode: plain.postal_code,
    consentMarketing: !!plain.consent_marketing,
    profileComplete: missingFields.length === 0,
    missingFields,
    beneficiaries: beneficiaries.map((item) => {
      const b = item.get ? item.get({ plain: true }) : item;
      return {
        id: b.id,
        name: b.name,
        gender: b.gender,
        birthDate: b.birth_date,
        relationship: b.relationship,
      };
    }),
  };
}

router.get('/profile', requireAuth, requireRole('customer'), async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.sub);
    if (!user) return res.status(404).json({ message: 'Nasabah tidak ditemukan.' });
    const beneficiaries = await Beneficiary.findAll({
      where: { user_id: user.id },
      order: [['created_at', 'ASC']],
    });
    res.json({ profile: toProfile(user, beneficiaries) });
  } catch (error) {
    next(error);
  }
});

router.put('/profile', requireAuth, requireRole('customer'), async (req, res, next) => {
  const {
    name,
    phone,
    gender,
    birthDate,
    maritalStatus,
    identityNumber,
    address,
    city,
    postalCode,
    consentMarketing,
    beneficiaries,
  } = req.body || {};

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(req.user.sub, { transaction });
      if (!user) {
        const error = new Error('Nasabah tidak ditemukan.');
        error.status = 404;
        throw error;
      }

      user.name = String(name || '').trim() || user.name;
      user.phone = String(phone || '').trim() || null;
      user.gender = ['male', 'female'].includes(gender) ? gender : null;
      user.birth_date = birthDate || null;
      user.marital_status = ['single', 'married', 'divorced', 'widowed'].includes(maritalStatus)
        ? maritalStatus
        : null;
      user.identity_number = String(identityNumber || '').trim() || null;
      user.address = String(address || '').trim() || null;
      user.city = String(city || '').trim() || null;
      user.postal_code = String(postalCode || '').trim() || null;
      user.consent_marketing = !!consentMarketing;

      await Beneficiary.destroy({ where: { user_id: user.id }, transaction });
      const validBeneficiaries = Array.isArray(beneficiaries)
        ? beneficiaries
            .map((item) => ({
              user_id: user.id,
              name: String(item?.name || '').trim(),
              gender: item?.gender,
              birth_date: item?.birthDate || null,
              relationship: String(item?.relationship || '').trim(),
            }))
            .filter(
              (item) =>
                item.name &&
                ['male', 'female'].includes(item.gender) &&
                item.birth_date &&
                item.relationship
            )
        : [];

      if (validBeneficiaries.length) {
        await Beneficiary.bulkCreate(validBeneficiaries, { transaction });
      }

      const completed = isProfileComplete(user, validBeneficiaries.length);
      user.profile_completed_at = completed ? user.profile_completed_at || new Date() : null;
      await user.save({ transaction });

      return { user, beneficiaries: validBeneficiaries };
    });

    const freshBeneficiaries = await Beneficiary.findAll({
      where: { user_id: result.user.id },
      order: [['created_at', 'ASC']],
    });
    const profile = toProfile(result.user, freshBeneficiaries);

    if (!profile.profileComplete) {
      return res.status(200).json({
        message: 'Data tersimpan, tetapi profil belum lengkap.',
        profile,
      });
    }

    res.json({ message: 'Data profil berhasil disimpan.', profile });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    next(error);
  }
});

router.post('/change-password', requireAuth, requireRole('customer'), async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ message: 'Kata sandi baru minimal 8 karakter.' });
    }

    const user = await User.findByPk(req.user.sub);
    if (!user) return res.status(404).json({ message: 'Nasabah tidak ditemukan.' });

    if (user.password_hash) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Kata sandi saat ini wajib diisi.' });
      }
      const valid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!valid) return res.status(400).json({ message: 'Kata sandi saat ini tidak sesuai.' });
    }

    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Kata sandi berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
