import { Injectable } from '@angular/core';
import { Product, ComparisonRow } from './product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private readonly products: Product[] = [
    {
      slug: 'pandai',
      variant: 'Pandai',
      name: 'Proteksi Perjalanan',
      tagline: 'Perlindungan Perjalanan Komprehensif',
      price: 'Rp 68.000',
      period: 'per bulan',
      highlight: 'Dengan Manfaat Pengembalian Premi',
      emoji: 'flight',
      badge: 'Terlengkap',
      color: '#1BB3E8',
      textLight: true,
      features: [
        'Kecelakaan diri hingga Rp 500 Juta',
        'Biaya medis darurat hingga Rp 200 Juta',
        'Keterlambatan penerbangan',
        'Kehilangan bagasi',
        'Evakuasi medis darurat',
      ],
      headline: 'Proteksi Menyeluruh untuk Petualang Sejati',
      description:
        'Dirancang untuk pelancong aktif yang ingin ketenangan pikiran penuh saat menjelajahi dunia. Proteksi Perjalanan Pandai memberikan perlindungan komprehensif dengan nilai manfaat tertinggi, plus keunggulan pengembalian premi jika tidak ada klaim.',
      targetUser: 'Traveler aktif, pekerja yang sering dinas luar negeri',
      duration: 'Tahunan atau per perjalanan',
      highlights: [
        { label: 'Kecelakaan Diri', value: 'Rp 500 Juta', icon: 'shield' },
        { label: 'Biaya Medis Darurat', value: 'Rp 200 Juta', icon: 'local_hospital' },
        { label: 'Evakuasi Medis', value: 'Rp 500 Juta', icon: 'health_and_safety' },
        { label: 'Kehilangan Bagasi', value: 'Rp 15 Juta', icon: 'luggage' },
        { label: 'Keterlambatan Penerbangan', value: 'Rp 1,5 Juta', icon: 'flight' },
        { label: 'Pengembalian Premi', value: '100%', icon: 'payments' },
      ],
      coverageDetails: [
        { kategori: 'Kecelakaan Diri', manfaat: 'Meninggal / Cacat Tetap Total', nilai: 'Rp 500 Juta' },
        { kategori: 'Medis Darurat', manfaat: 'Rawat Inap & Tindakan Medis', nilai: 'Rp 200 Juta' },
        { kategori: 'Evakuasi & Repatriasi', manfaat: 'Biaya Evakuasi Medis', nilai: 'Rp 500 Juta' },
        { kategori: 'Perjalanan', manfaat: 'Keterlambatan Penerbangan (>4 jam)', nilai: 'Rp 750 Ribu/4 jam' },
        { kategori: 'Bagasi', manfaat: 'Kehilangan / Kerusakan Bagasi', nilai: 'Rp 15 Juta' },
        { kategori: 'Pembatalan', manfaat: 'Pembatalan Perjalanan Mendadak', nilai: 'Rp 25 Juta' },
        { kategori: 'Pengembalian Premi', manfaat: 'Bebas Klaim Selama 1 Tahun', nilai: '100% Premi' },
      ],
      pros: ['Nilai manfaat tertinggi', 'Pengembalian premi unik', 'Berlaku di 150+ negara', 'Cashless di 5.000+ RS'],
      syarat: ['Usia 1–70 tahun', 'WNI / WNA berdomisili Indonesia', 'Tidak perlu medical check up hingga 60 tahun'],
    },
    {
      slug: 'sehat',
      variant: 'Sehat',
      name: 'Proteksi Perjalanan',
      tagline: 'Fokus Perlindungan Kesehatan',
      price: 'Rp 45.000',
      period: 'per bulan',
      highlight: 'Manfaat No Claim Bonus',
      emoji: 'local_hospital',
      badge: 'Terpopuler',
      color: '#FFD100',
      textLight: false,
      features: [
        'Biaya medis darurat hingga Rp 300 Juta',
        'Rawat inap di luar negeri',
        'Evakuasi medis & repatriasi',
        'Dokter online 24 jam',
        'Bonus bebas klaim 20%',
      ],
      headline: 'Kesehatan Terlindungi, Perjalanan Tak Terganggu',
      description:
        'Fokus pada perlindungan kesehatan dengan cakupan medis terluas. Dilengkapi No Claim Bonus — dapatkan diskon premi hingga 20% jika Anda tidak mengajukan klaim selama setahun.',
      targetUser: 'Wisatawan yang memprioritaskan perlindungan kesehatan',
      duration: 'Tahunan atau per perjalanan',
      highlights: [
        { label: 'Biaya Medis', value: 'Rp 300 Juta', icon: 'local_hospital' },
        { label: 'Rawat Inap LN', value: 'Covered', icon: 'bed' },
        { label: 'Dokter Online', value: '24 Jam', icon: 'medical_services' },
        { label: 'No Claim Bonus', value: '20%', icon: 'redeem' },
        { label: 'Repatriasi Jenazah', value: 'Rp 100 Juta', icon: 'flight' },
        { label: 'Bantuan Darurat', value: '24/7', icon: 'sos' },
      ],
      coverageDetails: [
        { kategori: 'Medis Rawat Inap', manfaat: 'Rawat Inap di Luar Negeri', nilai: 'Rp 300 Juta' },
        { kategori: 'Medis Rawat Jalan', manfaat: 'Konsultasi & Obat Darurat', nilai: 'Rp 50 Juta' },
        { kategori: 'Gigi Darurat', manfaat: 'Tindakan Gigi Akibat Kecelakaan', nilai: 'Rp 10 Juta' },
        { kategori: 'Evakuasi', manfaat: 'Evakuasi Medis Darurat', nilai: 'Rp 300 Juta' },
        { kategori: 'Repatriasi', manfaat: 'Pemulangan Jenazah', nilai: 'Rp 100 Juta' },
        { kategori: 'Dokter Online', manfaat: 'Konsultasi Dokter 24 Jam', nilai: 'Unlimited' },
        { kategori: 'No Claim Bonus', manfaat: 'Diskon Premi Tahun Berikut', nilai: '20%' },
      ],
      pros: ['Cakupan medis terluas', 'No Claim Bonus 20%', 'Dokter online 24 jam gratis', 'Cashless internasional'],
      syarat: ['Usia 1–70 tahun', 'WNI / WNA berdomisili Indonesia', 'Medical check up tidak diperlukan'],
    },
    {
      slug: 'xpress',
      variant: 'Xpress',
      name: 'Proteksi Perjalanan',
      tagline: 'Perlindungan Cepat & Mudah',
      price: 'Rp 29.000',
      period: 'per perjalanan',
      highlight: 'Seleksi Risiko Otomatis Diterima',
      emoji: 'bolt',
      badge: 'Tanpa MCU',
      color: '#0066B3',
      textLight: true,
      features: [
        'Kecelakaan diri hingga Rp 150 Juta',
        'Biaya medis darurat Rp 75 Juta',
        'Tanpa medical check up',
        'Proses klaim mudah via app',
        'Berlaku untuk 1 perjalanan',
      ],
      headline: 'Beli Sekarang, Langsung Berangkat!',
      description:
        'Solusi asuransi perjalanan super cepat tanpa kerumitan. Tidak perlu medical check up, tidak perlu mengisi formulir panjang. Seleksi risiko otomatis diterima — cocok untuk perjalanan mendadak.',
      targetUser: 'Traveler spontan, perjalanan singkat, pemula asuransi',
      duration: 'Per perjalanan (maks 30 hari)',
      highlights: [
        { label: 'Kecelakaan Diri', value: 'Rp 150 Juta', icon: 'shield' },
        { label: 'Biaya Medis', value: 'Rp 75 Juta', icon: 'local_hospital' },
        { label: 'Tanpa MCU', value: 'Otomatis', icon: 'bolt' },
        { label: 'Proses Beli', value: '< 5 Menit', icon: 'timer' },
        { label: 'Klaim via App', value: 'Digital', icon: 'smartphone' },
        { label: 'Berlaku', value: 'Langsung', icon: 'check_circle' },
      ],
      coverageDetails: [
        { kategori: 'Kecelakaan Diri', manfaat: 'Meninggal / Cacat Tetap Total', nilai: 'Rp 150 Juta' },
        { kategori: 'Medis Darurat', manfaat: 'Rawat Inap & Tindakan Medis', nilai: 'Rp 75 Juta' },
        { kategori: 'Evakuasi', manfaat: 'Evakuasi Medis Darurat', nilai: 'Rp 150 Juta' },
        { kategori: 'Keterlambatan', manfaat: 'Keterlambatan Penerbangan (>6 jam)', nilai: 'Rp 500 Ribu' },
        { kategori: 'Bagasi', manfaat: 'Kehilangan Bagasi', nilai: 'Rp 5 Juta' },
        { kategori: 'Klaim Digital', manfaat: 'Pengajuan via Aplikasi', nilai: '24/7' },
      ],
      pros: ['Tanpa medical check up', 'Proses beli 5 menit', 'Polis aktif langsung', 'Harga paling terjangkau'],
      syarat: ['Usia 3 bulan – 70 tahun', 'WNI / WNA', 'Tidak perlu dokumen medis'],
    },
    {
      slug: 'bunda',
      variant: 'Bunda',
      name: 'Proteksi Perjalanan',
      tagline: 'Perlindungan Ibu Hamil Bepergian',
      price: 'Rp 55.000',
      period: 'per bulan',
      highlight: 'Bayar 1 Tahun, Lindungi Hingga Lahir',
      emoji: 'pregnant_woman',
      badge: 'Khusus Bunda',
      color: '#E31E24',
      textLight: true,
      features: [
        'Komplikasi kehamilan',
        'Biaya persalinan darurat',
        'Evakuasi ibu & bayi',
        'Kehilangan bagasi',
        'Perlindungan bayi baru lahir',
      ],
      headline: 'Lindungi Momen Berharga Ibu & Buah Hati',
      description:
        'Satu-satunya asuransi perjalanan yang dirancang khusus untuk ibu hamil. Nikmati perlindungan lengkap dari komplikasi kehamilan hingga persalinan darurat, di mana pun Anda berada.',
      targetUser: 'Ibu hamil yang aktif bepergian, babymoon traveler',
      duration: 'Tahunan (hingga masa persalinan)',
      highlights: [
        { label: 'Komplikasi Kehamilan', value: 'Covered', icon: 'pregnant_woman' },
        { label: 'Persalinan Darurat', value: 'Rp 100 Juta', icon: 'child_care' },
        { label: 'Evakuasi Ibu+Bayi', value: 'Rp 200 Juta', icon: 'emergency' },
        { label: 'Tanpa MCU', value: 'Otomatis', icon: 'check_circle' },
        { label: 'Bayi Baru Lahir', value: 'Tercover', icon: 'favorite' },
        { label: 'Bayar Premi', value: 'Cukup 1x', icon: 'credit_card' },
      ],
      coverageDetails: [
        { kategori: 'Persalinan Darurat', manfaat: 'Biaya Persalinan Prematur / Darurat', nilai: 'Rp 100 Juta' },
        { kategori: 'Komplikasi Kehamilan', manfaat: 'Perawatan Komplikasi Medis', nilai: 'Rp 150 Juta' },
        { kategori: 'Evakuasi Ibu', manfaat: 'Evakuasi Medis Ibu Hamil', nilai: 'Rp 200 Juta' },
        { kategori: 'Evakuasi Bayi', manfaat: 'Evakuasi Bayi Baru Lahir', nilai: 'Rp 100 Juta' },
        { kategori: 'Kecelakaan Diri', manfaat: 'Perlindungan Ibu dari Kecelakaan', nilai: 'Rp 200 Juta' },
        { kategori: 'Kehilangan Bagasi', manfaat: 'Bagasi Perlengkapan Bayi', nilai: 'Rp 10 Juta' },
        { kategori: 'Perlindungan Bayi', manfaat: 'Bayi Baru Lahir hingga 30 Hari', nilai: 'Included' },
      ],
      pros: ['Satu-satunya di kelasnya', 'Perlindungan ibu + bayi', 'Tanpa medical check up', 'Harga spesial'],
      syarat: ['Usia ibu 20–40 tahun', 'Usia kandungan maks 28 minggu', 'WNI berdomisili Indonesia'],
    },
  ];

  private readonly comparisonRows: ComparisonRow[] = [
    { fitur: 'Harga Mulai', pandai: 'Rp 68.000/bln', sehat: 'Rp 45.000/bln', xpress: 'Rp 29.000/trip', bunda: 'Rp 55.000/bln' },
    { fitur: 'Kecelakaan Diri', pandai: 'Rp 500 Jt', sehat: 'Rp 200 Jt', xpress: 'Rp 150 Jt', bunda: 'Rp 200 Jt' },
    { fitur: 'Biaya Medis', pandai: 'Rp 200 Jt', sehat: 'Rp 300 Jt', xpress: 'Rp 75 Jt', bunda: 'Rp 150 Jt' },
    { fitur: 'Evakuasi Medis', pandai: 'Rp 500 Jt', sehat: 'Rp 300 Jt', xpress: 'Rp 150 Jt', bunda: 'Rp 200 Jt' },
    { fitur: 'Keterlambatan Pesawat', pandai: '✓', sehat: '✓', xpress: '✓', bunda: '✓' },
    { fitur: 'Kehilangan Bagasi', pandai: 'Rp 15 Jt', sehat: 'Rp 10 Jt', xpress: 'Rp 5 Jt', bunda: 'Rp 10 Jt' },
    { fitur: 'Pembatalan Perjalanan', pandai: 'Rp 25 Jt', sehat: 'Rp 15 Jt', xpress: '—', bunda: 'Rp 15 Jt' },
    { fitur: 'Pengembalian Premi', pandai: '✓ 100%', sehat: '—', xpress: '—', bunda: '—' },
    { fitur: 'No Claim Bonus', pandai: '—', sehat: '✓ 20%', xpress: '—', bunda: '—' },
    { fitur: 'Dokter Online 24 Jam', pandai: '—', sehat: '✓', xpress: '—', bunda: '✓' },
    { fitur: 'Tanpa Medical Check Up', pandai: '✓', sehat: '✓', xpress: '✓', bunda: '✓' },
    { fitur: 'Komplikasi Kehamilan', pandai: '—', sehat: '—', xpress: '—', bunda: '✓' },
    { fitur: 'Perlindungan Bayi', pandai: '—', sehat: '—', xpress: '—', bunda: '✓' },
    { fitur: 'Berlaku di', pandai: '150+ Negara', sehat: '150+ Negara', xpress: '150+ Negara', bunda: '150+ Negara' },
  ];

  getAll(): Product[] {
    return this.products;
  }

  getBySlug(slug: string): Product | undefined {
    return this.products.find((p) => p.slug === slug);
  }

  getComparisonRows(): ComparisonRow[] {
    return this.comparisonRows;
  }
}
