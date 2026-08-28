const express = require('express');
const midtransClient = require('midtrans-client');
const { PaymentOrder, Policy, User, Beneficiary, sequelize } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getMissingProfileFields } = require('../utils/profile');

const router = express.Router();

const PRODUCT_CATALOG = {
  pandai: {
    name: 'Bekal Proteksi Pandai',
    defaultPlan: 'pandai',
    coverageYears: 1,
    plans: {
      pandai: { name: 'Pandai', amount: 168000, benefits: ['Manfaat Pengembalian Premi'] },
    },
  },
  sehat: {
    name: 'Bekal Proteksi Sehat',
    defaultPlan: 'ximple',
    coverageYears: 1,
    plans: {
      ximple: {
        name: 'Ximple',
        amount: 60000,
        benefits: [
          'Rawat inap maksimal 45 hari per tahun Polis: Rp 150.000 per hari',
          'Rawat inap ICU maksimal 10 hari per tahun Polis: Rp 300.000 per hari',
          'No Claim Bonus 25% dari total premi yang telah dibayarkan',
        ],
      },
      xtandard: {
        name: 'Xtandard',
        amount: 90000,
        benefits: [
          'Rawat inap maksimal 45 hari per tahun Polis: Rp 300.000 per hari',
          'Rawat inap ICU maksimal 10 hari per tahun Polis: Rp 600.000 per hari',
          'No Claim Bonus 25% dari total premi yang telah dibayarkan',
        ],
      },
      xtra: {
        name: 'Xtra',
        amount: 120000,
        benefits: [
          'Rawat inap maksimal 45 hari per tahun Polis: Rp 500.000 per hari',
          'Rawat inap ICU maksimal 10 hari per tahun Polis: Rp 1.000.000 per hari',
          'No Claim Bonus 25% dari total premi yang telah dibayarkan',
        ],
      },
    },
  },
  xpress: {
    name: 'Bekal Proteksi Xpress',
    defaultPlan: 'xpress',
    coverageYears: 1,
    plans: {
      xpress: { name: 'Xpress', amount: 45000, benefits: ['Seleksi risiko otomatis diterima'] },
    },
  },
  bunda: {
    name: 'Bekal Proteksi Bunda',
    defaultPlan: 'bunda',
    coverageYears: 5,
    plans: {
      bunda: {
        name: 'Bunda',
        amount: 125000,
        benefits: ['Asuransi kehamilan tanpa medical check up', 'Bayar premi 1 tahun, perlindungan hingga 5 tahun*'],
      },
    },
  },
};

const AGREEMENT_VERSION = 'BH-DEMO-2026.08';

function isProduction() {
  return String(process.env.MIDTRANS_IS_PRODUCTION || 'false').toLowerCase() === 'true';
}

function isDemoMode() {
  return String(process.env.MIDTRANS_DEMO_MODE ?? 'true').toLowerCase() === 'true';
}

function isMidtransConfigured() {
  return Boolean(process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_CLIENT_KEY);
}

function ensureMidtransConfigured(res) {
  if (isDemoMode()) return true;
  if (isMidtransConfigured()) return true;
  res.status(503).json({
    message: 'Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY dan MIDTRANS_CLIENT_KEY atau aktifkan MIDTRANS_DEMO_MODE=true.',
  });
  return false;
}

function getSnapClient() {
  return new midtransClient.Snap({
    isProduction: isProduction(),
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY,
  });
}

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

function addYears(dateString, years) {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  date.setFullYear(date.getFullYear() + years);
  date.setDate(date.getDate() - 1);
  return date.toISOString().slice(0, 10);
}

function publicOrder(order) {
  const plain = order.get ? order.get({ plain: true }) : order;
  return {
    id: plain.id,
    orderId: plain.order_id,
    userId: plain.user_id,
    policyId: plain.policy_id,
    productSlug: plain.product_slug,
    productName: plain.product_name,
    planCode: plain.plan_code,
    planName: plain.plan_name,
    amount: Number(plain.amount),
    coverageStartDate: plain.coverage_start_date,
    destination: plain.destination,
    departDate: plain.depart_date,
    returnDate: plain.return_date,
    participants: plain.participants,
    insuredName: plain.insured_name,
    insuredEmail: plain.insured_email,
    insuredPhone: plain.insured_phone,
    healthStatementAccepted: !!plain.health_statement_accepted,
    termsAccepted: !!plain.terms_accepted,
    agreementVersion: plain.agreement_version,
    agreementAcceptedAt: plain.agreement_accepted_at,
    applicationSnapshot: plain.application_snapshot,
    status: plain.status,
    paymentType: plain.payment_type,
    transactionStatus: plain.transaction_status,
    transactionId: plain.transaction_id,
    paidAt: plain.paid_at,
    createdAt: plain.created_at,
    updatedAt: plain.updated_at,
    customerName: plain.customer?.name,
    customerEmail: plain.customer?.email,
  };
}

function deriveOrderStatus(statusResponse) {
  const transactionStatus = statusResponse?.transaction_status;
  const fraudStatus = statusResponse?.fraud_status;

  if (transactionStatus === 'settlement') return 'paid';
  if (transactionStatus === 'capture') {
    return !fraudStatus || fraudStatus === 'accept' ? 'paid' : 'challenge';
  }
  if (transactionStatus === 'pending') return 'pending';
  if (transactionStatus === 'deny') return 'failed';
  if (transactionStatus === 'cancel') return 'cancelled';
  if (transactionStatus === 'expire') return 'expired';
  if (fraudStatus === 'challenge') return 'challenge';
  return 'pending';
}

async function createPolicyIfPaid(current, transaction) {
  if (current.status !== 'paid' || current.policy_id) return;

  const product = PRODUCT_CATALOG[current.product_slug];
  const coverageYears = product?.coverageYears || 1;
  const policyNumber = `BHP-${new Date().getFullYear()}-${current.order_id.replace(/[^A-Z0-9]/gi, '').slice(-10).toUpperCase()}`;

  const policy = await Policy.create(
    {
      policy_number: policyNumber,
      user_id: current.user_id,
      product_slug: current.product_slug,
      product_name: current.product_name,
      plan_code: current.plan_code,
      plan_name: current.plan_name,
      price_paid: formatRupiah(current.amount),
      start_date: current.coverage_start_date,
      end_date: current.coverage_start_date ? addYears(current.coverage_start_date, coverageYears) : null,
      status: 'active',
    },
    { transaction }
  );
  current.policy_id = policy.id;
}

async function applyMidtransStatus(order, statusResponse) {
  const nextStatus = deriveOrderStatus(statusResponse);

  return sequelize.transaction(async (transaction) => {
    const current = await PaymentOrder.findByPk(order.id, { transaction });
    if (!current) throw new Error('Order pembayaran tidak ditemukan.');

    current.status = nextStatus;
    current.payment_type = statusResponse?.payment_type || current.payment_type;
    current.transaction_status = statusResponse?.transaction_status || current.transaction_status;
    current.transaction_id = statusResponse?.transaction_id || current.transaction_id;
    current.fraud_status = statusResponse?.fraud_status || current.fraud_status;
    if (nextStatus === 'paid') current.paid_at = current.paid_at || new Date();

    await createPolicyIfPaid(current, transaction);
    await current.save({ transaction });
    return current;
  });
}

async function applyDemoStatus(order, requestedStatus, paymentType = 'demo_qris') {
  const allowed = ['paid', 'pending', 'failed'];
  const nextStatus = allowed.includes(requestedStatus) ? requestedStatus : 'pending';

  return sequelize.transaction(async (transaction) => {
    const current = await PaymentOrder.findByPk(order.id, { transaction });
    if (!current) throw new Error('Order pembayaran tidak ditemukan.');

    current.status = nextStatus;
    current.payment_type = paymentType;
    current.transaction_status = nextStatus === 'paid' ? 'settlement' : nextStatus === 'failed' ? 'deny' : 'pending';
    current.transaction_id = current.transaction_id || `DEMO-${Date.now()}`;
    current.fraud_status = 'accept';
    if (nextStatus === 'paid') current.paid_at = current.paid_at || new Date();

    await createPolicyIfPaid(current, transaction);
    await current.save({ transaction });
    return current;
  });
}

function canReadOrder(req, order) {
  return req.user.role === 'admin' || order.user_id === req.user.sub;
}

router.post('/create', requireAuth, requireRole('customer'), async (req, res, next) => {
  if (!ensureMidtransConfigured(res)) return;

  try {
    const {
      productSlug,
      planCode,
      coverageStartDate,
      healthDeclaration,
      termsAccepted,
      applicationAccepted,
    } = req.body || {};

    const product = PRODUCT_CATALOG[productSlug];
    if (!product) return res.status(400).json({ message: 'Produk tidak valid.' });

    const selectedPlanCode = planCode || product.defaultPlan;
    const plan = product.plans[selectedPlanCode];
    if (!plan) return res.status(400).json({ message: 'Plan produk tidak valid.' });
    if (!coverageStartDate) return res.status(400).json({ message: 'Tanggal mulai perlindungan wajib diisi.' });

    if (healthDeclaration !== 'yes') {
      return res.status(422).json({
        message: 'Pengajuan tidak dapat dilanjutkan karena pernyataan kesehatan tidak disetujui.',
      });
    }
    if (!termsAccepted || !applicationAccepted) {
      return res.status(400).json({ message: 'Persetujuan permohonan dan syarat polis wajib diberikan.' });
    }

    const user = await User.findByPk(req.user.sub);
    if (!user) return res.status(404).json({ message: 'Nasabah tidak ditemukan.' });
    const beneficiaries = await Beneficiary.findAll({ where: { user_id: user.id } });
    const missingFields = getMissingProfileFields(user, beneficiaries.length);
    if (missingFields.length) {
      return res.status(409).json({
        message: 'Lengkapi profil nasabah sebelum membeli polis.',
        missingFields,
        code: 'PROFILE_INCOMPLETE',
      });
    }

    const orderId = `BH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const snapshot = {
      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        birthDate: user.birth_date,
        maritalStatus: user.marital_status,
        identityNumber: user.identity_number,
        address: user.address,
        city: user.city,
        postalCode: user.postal_code,
      },
      beneficiaries: beneficiaries.map((b) => ({
        name: b.name,
        gender: b.gender,
        birthDate: b.birth_date,
        relationship: b.relationship,
      })),
      product: {
        slug: productSlug,
        name: product.name,
        planCode: selectedPlanCode,
        planName: plan.name,
        amount: plan.amount,
        benefits: plan.benefits,
      },
      declarations: {
        healthStatementAccepted: true,
        exclusionsRead: true,
        applicationAccepted: true,
        termsAccepted: true,
      },
    };

    const order = await PaymentOrder.create({
      order_id: orderId,
      user_id: user.id,
      product_slug: productSlug,
      product_name: product.name,
      plan_code: selectedPlanCode,
      plan_name: plan.name,
      amount: plan.amount,
      coverage_start_date: coverageStartDate,
      insured_name: user.name,
      insured_email: user.email,
      insured_phone: user.phone,
      health_statement_accepted: true,
      terms_accepted: true,
      agreement_version: AGREEMENT_VERSION,
      agreement_accepted_at: new Date(),
      application_snapshot: snapshot,
      status: 'pending',
    });

    if (isDemoMode()) {
      return res.status(201).json({
        order: publicOrder(order),
        demoMode: true,
        sandbox: true,
      });
    }

    try {
      const snap = getSnapClient();
      const transaction = await snap.createTransaction({
        transaction_details: {
          order_id: orderId,
          gross_amount: plan.amount,
        },
        item_details: [
          {
            id: `${productSlug}-${selectedPlanCode}`,
            price: plan.amount,
            quantity: 1,
            name: `${product.name} - ${plan.name}`,
          },
        ],
        customer_details: {
          first_name: user.name,
          email: user.email,
          phone: user.phone,
        },
        credit_card: { secure: true },
        custom_field1: selectedPlanCode,
      });

      order.snap_token = transaction.token;
      order.snap_redirect_url = transaction.redirect_url;
      await order.save();

      return res.status(201).json({
        order: publicOrder(order),
        demoMode: false,
        sandbox: !isProduction(),
        snapToken: transaction.token,
        redirectUrl: transaction.redirect_url,
        clientKey: process.env.MIDTRANS_CLIENT_KEY,
        snapJsUrl: isProduction()
          ? 'https://app.midtrans.com/snap/snap.js'
          : 'https://app.sandbox.midtrans.com/snap/snap.js',
      });
    } catch (midtransError) {
      order.status = 'failed';
      await order.save();
      console.error('Midtrans create transaction error:', midtransError.message);
      return res.status(502).json({
        message: 'Gagal membuat transaksi Midtrans Sandbox. Periksa Server Key/Client Key dan koneksi internet.',
      });
    }
  } catch (error) {
    next(error);
  }
});

router.post('/:orderId/demo-status', requireAuth, requireRole('customer'), async (req, res, next) => {
  if (!isDemoMode()) return res.status(404).json({ message: 'Mode demo sandbox tidak aktif.' });
  try {
    const order = await PaymentOrder.findOne({ where: { order_id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order pembayaran tidak ditemukan.' });
    if (!canReadOrder(req, order)) return res.status(403).json({ message: 'Akses ditolak.' });

    const updated = await applyDemoStatus(order, req.body?.status, req.body?.paymentType);
    res.json({
      order: publicOrder(updated),
      message:
        updated.status === 'paid'
          ? 'Simulasi pembayaran berhasil. Polis demo sudah diterbitkan.'
          : updated.status === 'failed'
            ? 'Simulasi pembayaran dibuat gagal.'
            : 'Simulasi pembayaran masih menunggu.',
    });
  } catch (error) {
    next(error);
  }
});

router.get('/my', requireAuth, requireRole('customer'), async (req, res, next) => {
  try {
    const orders = await PaymentOrder.findAll({
      where: { user_id: req.user.sub },
      order: [['created_at', 'DESC']],
    });
    res.json({ orders: orders.map(publicOrder) });
  } catch (error) {
    next(error);
  }
});

router.get('/:orderId/status', requireAuth, async (req, res, next) => {
  try {
    const order = await PaymentOrder.findOne({ where: { order_id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order pembayaran tidak ditemukan.' });
    if (!canReadOrder(req, order)) return res.status(403).json({ message: 'Akses ditolak.' });
    res.json({ order: publicOrder(order), demoMode: isDemoMode() });
  } catch (error) {
    next(error);
  }
});

router.post('/:orderId/sync', requireAuth, async (req, res, next) => {
  if (!ensureMidtransConfigured(res)) return;

  try {
    const order = await PaymentOrder.findOne({ where: { order_id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order pembayaran tidak ditemukan.' });
    if (!canReadOrder(req, order)) return res.status(403).json({ message: 'Akses ditolak.' });

    if (isDemoMode()) {
      return res.json({ order: publicOrder(order), message: 'Mode demo aktif. Gunakan kontrol simulasi pembayaran.' });
    }

    try {
      const snap = getSnapClient();
      const statusResponse = await snap.transaction.status(order.order_id);
      const updated = await applyMidtransStatus(order, statusResponse);
      return res.json({ order: publicOrder(updated) });
    } catch (midtransError) {
      const code = midtransError?.ApiResponse?.status_code || midtransError?.httpStatusCode;
      if (String(code) === '404') {
        return res.json({ order: publicOrder(order), message: 'Pembayaran belum diproses di Midtrans.' });
      }
      console.error('Midtrans sync error:', midtransError.message);
      return res.status(502).json({ message: 'Gagal memeriksa status transaksi ke Midtrans.' });
    }
  } catch (error) {
    next(error);
  }
});

router.post('/notification/midtrans', async (req, res, next) => {
  if (isDemoMode()) return res.json({ message: 'Demo mode aktif; notifikasi Midtrans diabaikan.' });
  if (!ensureMidtransConfigured(res)) return;

  try {
    const snap = getSnapClient();
    const statusResponse = await snap.transaction.notification(req.body);
    const order = await PaymentOrder.findOne({ where: { order_id: statusResponse.order_id } });
    if (!order) return res.status(404).json({ message: 'Order pembayaran tidak ditemukan.' });

    const updated = await applyMidtransStatus(order, statusResponse);
    res.json({ message: 'Notification processed.', status: updated.status });
  } catch (error) {
    console.error('Midtrans notification error:', error.message);
    next(error);
  }
});

router.get('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;

    const orders = await PaymentOrder.findAll({
      where,
      include: [{ model: User, as: 'customer', attributes: ['name', 'email'] }],
      order: [['created_at', 'DESC']],
    });

    res.json({ orders: orders.map(publicOrder) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
