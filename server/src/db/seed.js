const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const bcrypt = require('bcryptjs');
const { sequelize, User, Beneficiary, Policy, Claim, Contact, PremiQuote, PaymentOrder, Activity } = require('../models');

const ADMIN_EMAIL = 'admin@bekalhidup.co.id';
const ADMIN_PASSWORD = 'Admin123!';
const CUSTOMER_PASSWORD = 'Nasabah123!';

const customersSeed = [
  ['Sari Dewi', 'sari.dewi@example.com', '081234567801', 'active'],
  ['Budi Santoso', 'budi.santoso@example.com', '081234567802', 'active'],
  ['Mega Putri', 'mega.putri@example.com', '081234567803', 'active'],
  ['Andi Pratama', 'andi.pratama@example.com', '081234567804', 'active'],
  ['Nadia Rahma', 'nadia.rahma@example.com', '081234567805', 'active'],
  ['Dimas Saputra', 'dimas.saputra@example.com', '081234567806', 'active'],
  ['Putri Lestari', 'putri.lestari@example.com', '081234567807', 'active'],
  ['Raka Mahendra', 'raka.mahendra@example.com', '081234567808', 'inactive'],
  ['Citra Anggraini', 'citra.anggraini@example.com', '081234567809', 'active'],
  ['Fajar Nugroho', 'fajar.nugroho@example.com', '081234567810', 'active'],
  ['Ayu Wulandari', 'ayu.wulandari@example.com', '081234567811', 'active'],
  ['Rizal Maulana', 'rizal.maulana@example.com', '081234567812', 'inactive'],
];

const products = {
  pandai: { product_name: 'Bekal Proteksi Pandai', price_paid: 'Rp 168.000', amount: 168000, plan_code: 'pandai', plan_name: 'Pandai' },
  sehat: { product_name: 'Bekal Proteksi Sehat', price_paid: 'Rp 90.000', amount: 90000, plan_code: 'xtandard', plan_name: 'Xtandard' },
  xpress: { product_name: 'Bekal Proteksi Xpress', price_paid: 'Rp 45.000', amount: 45000, plan_code: 'xpress', plan_name: 'Xpress' },
  bunda: { product_name: 'Bekal Proteksi Bunda', price_paid: 'Rp 125.000', amount: 125000, plan_code: 'bunda', plan_name: 'Bunda' },
};

function daysFromNow(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const [admin] = await User.findOrCreate({
    where: { email: ADMIN_EMAIL },
    defaults: {
      name: 'Administrator Bekal Hidup',
      password_hash: adminHash,
      role: 'admin',
      status: 'active',
    },
  });

  if (admin.role !== 'admin' || !admin.password_hash) {
    admin.role = 'admin';
    admin.password_hash = adminHash;
    admin.status = 'active';
    await admin.save();
  }

  const customerHash = await bcrypt.hash(CUSTOMER_PASSWORD, 10);
  const customers = [];
  for (const [name, email, phone, status] of customersSeed) {
    const [customer] = await User.findOrCreate({
      where: { email },
      defaults: { name, phone, password_hash: customerHash, role: 'customer', status },
    });
    const seedIndex = customers.length;
    customer.role = 'customer';
    customer.name = name;
    customer.phone = phone;
    customer.status = status;
    customer.password_hash = customer.password_hash || customerHash;
    customer.gender = seedIndex % 2 === 0 ? 'female' : 'male';
    customer.birth_date = `${1988 + (seedIndex % 8)}-${String((seedIndex % 9) + 1).padStart(2, '0')}-${String((seedIndex % 20) + 5).padStart(2, '0')}`;
    customer.marital_status = seedIndex % 3 === 0 ? 'married' : 'single';
    customer.identity_number = `327301${String(900000 + seedIndex).padStart(6, '0')}`;
    customer.address = `Jl. Contoh Nasabah No. ${seedIndex + 1}`;
    customer.city = seedIndex % 2 === 0 ? 'Jakarta' : 'Bogor';
    customer.postal_code = seedIndex % 2 === 0 ? '12940' : '16128';
    customer.consent_marketing = seedIndex % 2 === 0;
    customer.profile_completed_at = customer.profile_completed_at || new Date();
    await customer.save();
    customers.push(customer);
  }

  if ((await Beneficiary.count()) === 0) {
    for (let i = 0; i < customers.length; i += 1) {
      const customer = customers[i];
      await Beneficiary.create({
        user_id: customer.id,
        name: i % 2 === 0 ? `Ahli Waris ${customer.name}` : `Keluarga ${customer.name}`,
        gender: i % 2 === 0 ? 'male' : 'female',
        birth_date: `${1990 + (i % 6)}-06-15`,
        relationship: i % 3 === 0 ? 'Pasangan' : 'Saudara',
      });
    }
  }

  const existingPolicies = await Policy.count();
  if (existingPolicies === 0) {
    const policySpecs = [
      [0, 'pandai', 'Jepang', -210, 155, 'active'],
      [0, 'xpress', 'Singapura', -35, -28, 'expired'],
      [1, 'xpress', 'Malaysia', -15, 5, 'active'],
      [2, 'bunda', 'Australia', -95, 270, 'active'],
      [3, 'sehat', 'Korea Selatan', -40, 325, 'active'],
      [4, 'pandai', 'Eropa', -20, 345, 'active'],
      [5, 'sehat', 'Thailand', -375, -10, 'expired'],
      [5, 'xpress', 'Vietnam', 12, 18, 'pending'],
      [6, 'bunda', 'Bali', -12, 353, 'active'],
      [7, 'pandai', 'Amerika Serikat', -100, 265, 'cancelled'],
      [8, 'xpress', 'Hong Kong', 5, 12, 'pending'],
      [9, 'sehat', 'Taiwan', -60, 305, 'active'],
      [10, 'pandai', 'Turki', -30, 335, 'active'],
      [10, 'xpress', 'Brunei', -7, 0, 'expired'],
      [11, 'sehat', 'Filipina', 20, 35, 'pending'],
      [3, 'xpress', 'Singapura', -7, -2, 'expired'],
      [4, 'bunda', 'Jepang', 30, 395, 'pending'],
      [8, 'pandai', 'Selandia Baru', -160, 205, 'active'],
    ];

    for (const [customerIndex, slug, destination, startOffset, endOffset, status] of policySpecs) {
      const product = products[slug];
      await Policy.create({
        user_id: customers[customerIndex].id,
        product_slug: slug,
        policy_number: `BHP-SEED-${String((await Policy.count()) + 1).padStart(6, '0')}`,
        product_name: product.product_name,
        plan_code: product.plan_code,
        plan_name: product.plan_name,
        price_paid: product.price_paid,
        destination,
        start_date: daysFromNow(startOffset),
        end_date: daysFromNow(endOffset),
        status,
      });
    }
  }

  const policies = await Policy.findAll({ order: [['created_at', 'ASC']] });


  if ((await PaymentOrder.count()) === 0) {
    const paymentSpecs = [
      [0, 'pandai', 'Jepang', -220, -210, 'paid', 'bank_transfer', 0],
      [1, 'xpress', 'Malaysia', -20, -15, 'paid', 'gopay', 2],
      [2, 'bunda', 'Australia', -105, -95, 'paid', 'credit_card', 3],
      [3, 'sehat', 'Korea Selatan', -50, -40, 'paid', 'bank_transfer', 4],
      [4, 'pandai', 'Eropa', -30, -20, 'paid', 'qris', 5],
      [5, 'xpress', 'Vietnam', 8, 12, 'pending', null, null],
      [6, 'bunda', 'Bali', -18, -12, 'paid', 'bank_transfer', 8],
      [7, 'pandai', 'Amerika Serikat', -110, -100, 'cancelled', 'credit_card', null],
      [8, 'xpress', 'Hong Kong', 2, 5, 'pending', null, null],
      [9, 'sehat', 'Taiwan', -70, -60, 'paid', 'shopeepay', 11],
      [10, 'pandai', 'Turki', -40, -30, 'paid', 'bank_transfer', 12],
      [11, 'sehat', 'Filipina', 15, 20, 'challenge', 'credit_card', null],
      [3, 'xpress', 'Singapura', -14, -7, 'expired', 'bank_transfer', null],
      [4, 'bunda', 'Jepang', 25, 30, 'pending', null, null],
    ];

    for (let i = 0; i < paymentSpecs.length; i += 1) {
      const [customerIndex, slug, destination, departOffset, returnOffset, status, paymentType, policyIndex] = paymentSpecs[i];
      const product = products[slug];
      const customer = customers[customerIndex];
      const policy = Number.isInteger(policyIndex) ? policies[policyIndex] : null;
      await PaymentOrder.create({
        order_id: `BH-SEED-2026-${String(i + 1).padStart(4, '0')}`,
        user_id: customer.id,
        policy_id: status === 'paid' ? policy?.id || null : null,
        product_slug: slug,
        product_name: product.product_name,
        plan_code: product.plan_code,
        plan_name: product.plan_name,
        amount: product.amount,
        coverage_start_date: daysFromNow(departOffset),
        destination,
        depart_date: daysFromNow(departOffset),
        return_date: daysFromNow(returnOffset),
        participants: i % 4 === 0 ? '2 Orang' : '1 Orang (Individu)',
        insured_name: customer.name,
        insured_email: customer.email,
        insured_phone: customer.phone,
        health_statement_accepted: true,
        terms_accepted: true,
        agreement_version: 'BH-DEMO-2026.08',
        agreement_accepted_at: new Date(),
        application_snapshot: { seed: true, product: product.product_name, plan: product.plan_name },
        status,
        payment_type: paymentType,
        transaction_status:
          status === 'paid'
            ? 'settlement'
            : status === 'pending' || status === 'challenge'
              ? 'pending'
              : status === 'expired'
                ? 'expire'
                : 'cancel',
        transaction_id: `seed-midtrans-${String(i + 1).padStart(4, '0')}`,
        fraud_status: status === 'challenge' ? 'challenge' : status === 'paid' ? 'accept' : null,
        paid_at: status === 'paid' ? new Date() : null,
      });
    }
  }

  if ((await Claim.count()) === 0) {
    const statuses = ['baru', 'diverifikasi', 'diproses', 'disetujui', 'ditolak', 'selesai'];
    const types = ['Biaya Medis', 'Keterlambatan Penerbangan', 'Kehilangan Bagasi', 'Pembatalan Perjalanan'];
    const descriptions = [
      'Rawat jalan darurat saat perjalanan karena demam tinggi dan memerlukan pemeriksaan dokter serta obat.',
      'Penerbangan mengalami keterlambatan lebih dari delapan jam sehingga menimbulkan biaya tambahan penginapan.',
      'Bagasi tidak tiba di bandara tujuan dan baru ditemukan beberapa hari setelah laporan dibuat.',
      'Perjalanan harus dibatalkan karena kondisi darurat keluarga yang terjadi sebelum tanggal keberangkatan.',
    ];

    for (let i = 0; i < 12; i += 1) {
      const customer = customers[i % customers.length];
      const customerPolicies = policies.filter((p) => p.user_id === customer.id);
      const policy = customerPolicies[0] || policies[i % policies.length];
      const claim = await Claim.create({
        user_id: customer.id,
        policy_id: policy?.id || null,
        policy_number: `BH-2026-${String(101 + i).padStart(6, '0')}`,
        full_name: customer.name,
        email: customer.email,
        phone: customer.phone,
        claim_type: types[i % types.length],
        incident_date: daysFromNow(-(4 + i * 3)),
        description: descriptions[i % descriptions.length],
        status: statuses[i % statuses.length],
        assigned_to: admin.id,
      });

      await Activity.create({
        entity_type: 'claim',
        entity_id: claim.id,
        note: 'Klaim diterima oleh sistem dan masuk antrean verifikasi.',
        created_by: customer.id,
      });
      if (claim.status !== 'baru') {
        await Activity.create({
          entity_type: 'claim',
          entity_id: claim.id,
          note: `Administrator memperbarui status klaim menjadi ${claim.status}.`,
          created_by: admin.id,
        });
      }
    }
  }

  if ((await Contact.count()) === 0) {
    const leads = [
      ['Andi Wijaya', 'andi.wijaya@example.com', 'Tanya produk Xpress', 'Apakah Proteksi Xpress bisa dibeli pada hari yang sama dengan keberangkatan?', 'baru'],
      ['Maya Kurnia', 'maya.kurnia@example.com', 'Perlindungan keluarga', 'Saya ingin mengetahui produk yang paling sesuai untuk perjalanan keluarga ke Jepang.', 'ditindaklanjuti'],
      ['Doni Firmansyah', 'doni.f@example.com', 'Cara klaim bagasi', 'Mohon informasi dokumen yang perlu disiapkan untuk klaim kehilangan bagasi.', 'selesai'],
      ['Lina Hartati', 'lina.h@example.com', 'Proteksi kehamilan', 'Apakah Proteksi Bunda masih dapat dibeli untuk usia kandungan 24 minggu?', 'baru'],
      ['Yoga Prasetyo', 'yoga.p@example.com', 'Perjalanan bisnis', 'Perusahaan kami membutuhkan perlindungan untuk perjalanan bisnis rutin karyawan.', 'ditindaklanjuti'],
      ['Tania Kusuma', 'tania.k@example.com', 'Negara tujuan', 'Apakah perjalanan ke Turki termasuk dalam cakupan perlindungan internasional?', 'selesai'],
      ['Kevin Surya', 'kevin.s@example.com', 'Metode pembayaran', 'Apakah pembayaran premi dapat menggunakan kartu kredit dan virtual account?', 'baru'],
      ['Rina Amelia', 'rina.a@example.com', 'Perpanjangan polis', 'Saya ingin memperpanjang polis tahunan yang akan segera berakhir bulan depan.', 'ditindaklanjuti'],
      ['Aldo Setiawan', 'aldo.s@example.com', 'Medical check up', 'Apakah pembelian produk Sehat memerlukan pemeriksaan kesehatan sebelumnya?', 'selesai'],
      ['Nisa Ramadhani', 'nisa.r@example.com', 'Coverage Asia', 'Saya akan mengunjungi tiga negara Asia dalam satu perjalanan, apakah satu polis cukup?', 'baru'],
      ['Rudi Hermawan', 'rudi.h@example.com', 'Status pengajuan', 'Mohon bantuan untuk mengecek tindak lanjut pengajuan informasi produk saya.', 'ditindaklanjuti'],
      ['Melati Putri', 'melati.p@example.com', 'Proteksi anak', 'Apakah anak usia lima tahun dapat masuk dalam polis perjalanan keluarga?', 'baru'],
    ];
    for (const [name, email, subject, message, status] of leads) {
      await Contact.create({ name, email, subject, message, status, assigned_to: admin.id });
    }
  }

  if ((await PremiQuote.count()) === 0) {
    const destinations = ['Jepang', 'Singapura', 'Australia', 'Korea Selatan', 'Thailand', 'Malaysia', 'Turki', 'Taiwan', 'Vietnam', 'Selandia Baru'];
    for (let i = 0; i < destinations.length; i += 1) {
      await PremiQuote.create({
        user_id: i < customers.length ? customers[i].id : null,
        destination: destinations[i],
        depart_date: daysFromNow(10 + i * 4),
        return_date: daysFromNow(16 + i * 4),
        participants: i % 3 === 0 ? '2 Orang' : i % 3 === 1 ? '1 Orang (Individu)' : 'Keluarga',
      });
    }
  }

  console.log('Seeding CRM selesai.');
  console.log(`Admin : ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`Nasabah contoh : sari.dewi@example.com / ${CUSTOMER_PASSWORD}`);
  console.log(`Data: ${await User.count({ where: { role: 'customer' } })} nasabah, ${await Policy.count()} polis, ${await PaymentOrder.count()} pembayaran, ${await Beneficiary.count()} ahli waris, ${await Claim.count()} klaim, ${await Contact.count()} leads, ${await PremiQuote.count()} estimasi premi.`);
}

seed()
  .catch((error) => {
    console.error('Seeding gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
