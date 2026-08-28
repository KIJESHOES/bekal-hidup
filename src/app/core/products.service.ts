import { Injectable } from '@angular/core';
import { Product, ComparisonRow } from './product.model';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly products: Product[] = [
    {
      slug: 'pandai',
      variant: 'Pandai',
      name: 'Bekal Proteksi',
      tagline: 'Dengan Manfaat Pengembalian Premi',
      price: 'Rp 168.000',
      priceAmount: 168000,
      period: 'per bulan',
      highlight: 'Dengan Manfaat Pengembalian Premi',
      emoji: 'shield',
      badge: 'Pandai',
      color: '#1FA6D8',
      textLight: true,
      features: [
        'Harga mulai dari Rp 168.000 per bulan',
        'Dengan Manfaat Pengembalian Premi',
        'Syarat dan ketentuan mengikuti polis',
      ],
      plans: [
        {
          code: 'pandai',
          name: 'Pandai',
          price: 'Rp 168.000',
          priceAmount: 168000,
          period: 'per bulan',
          benefits: ['Manfaat Pengembalian Premi', 'Ketentuan manfaat mengikuti polis yang berlaku'],
        },
      ],
      headline: 'Bekal Proteksi Pandai',
      description: 'Bekal Proteksi Pandai dengan manfaat pengembalian premi. Informasi manfaat dan ketentuan lengkap mengikuti polis yang berlaku.',
      targetUser: 'Nasabah yang membutuhkan perlindungan dengan manfaat pengembalian premi',
      duration: 'Mengikuti ketentuan polis',
      highlights: [
        { label: 'Harga mulai', value: 'Rp 168.000', icon: 'payments' },
        { label: 'Pembayaran', value: 'Per bulan', icon: 'calendar_month' },
        { label: 'Manfaat utama', value: 'Pengembalian Premi', icon: 'redeem' },
      ],
      coverageDetails: [
        { kategori: 'Manfaat Utama', manfaat: 'Manfaat Pengembalian Premi', nilai: 'Sesuai ketentuan polis' },
      ],
      pros: ['Manfaat Pengembalian Premi', 'Pembelian dan pengelolaan data nasabah secara digital'],
      syarat: ['Data nasabah harus lengkap', 'Pernyataan kesehatan dan persetujuan polis wajib disetujui', 'Ketentuan akhir mengikuti polis'],
    },
    {
      slug: 'sehat',
      variant: 'Sehat',
      name: 'Bekal Proteksi',
      tagline: 'Manfaat No Claim Bonus',
      price: 'Rp 60.000',
      priceAmount: 60000,
      period: 'per bulan',
      highlight: 'Manfaat No Claim Bonus',
      emoji: 'local_hospital',
      badge: 'No Claim Bonus',
      color: '#FFD100',
      textLight: true,
      features: [
        'Harga mulai dari Rp 60.000 per bulan',
        'Manfaat Rawat Inap',
        'Manfaat Rawat Inap ICU',
        'No Claim Bonus 25%',
        'Dapat diperbarui setiap tahun',
      ],
      plans: [
        {
          code: 'ximple',
          name: 'Ximple',
          price: 'Rp 60.000',
          priceAmount: 60000,
          period: 'per bulan',
          benefits: [
            'Rawat inap maksimal 45 hari per tahun Polis: Rp 150.000 per hari',
            'Rawat inap ICU maksimal 10 hari per tahun Polis: Rp 300.000 per hari',
            'No Claim Bonus 25% dari total premi yang telah dibayarkan',
          ],
        },
        {
          code: 'xtandard',
          name: 'Xtandard',
          price: 'Rp 90.000',
          priceAmount: 90000,
          period: 'per bulan',
          benefits: [
            'Rawat inap maksimal 45 hari per tahun Polis: Rp 300.000 per hari',
            'Rawat inap ICU maksimal 10 hari per tahun Polis: Rp 600.000 per hari',
            'No Claim Bonus 25% dari total premi yang telah dibayarkan',
          ],
        },
        {
          code: 'xtra',
          name: 'Xtra',
          price: 'Rp 120.000',
          priceAmount: 120000,
          period: 'per bulan',
          benefits: [
            'Rawat inap maksimal 45 hari per tahun Polis: Rp 500.000 per hari',
            'Rawat inap ICU maksimal 10 hari per tahun Polis: Rp 1.000.000 per hari',
            'No Claim Bonus 25% dari total premi yang telah dibayarkan',
          ],
        },
      ],
      headline: 'Bekal Proteksi Sehat',
      description: 'Produk asuransi berjangka yang dapat diperbarui setiap tahun dengan manfaat rawat inap dan No Claim Bonus.',
      targetUser: 'Nasabah yang membutuhkan manfaat rawat inap dan ICU',
      duration: 'Dapat diperbarui setiap tahun',
      highlights: [
        { label: 'Plan Ximple', value: 'Rp 300 Ribu', icon: 'health_and_safety' },
        { label: 'Plan Xtandard', value: 'Rp 600 Ribu', icon: 'health_and_safety' },
        { label: 'Plan Xtra', value: 'Rp 1 Juta', icon: 'health_and_safety' },
        { label: 'No Claim Bonus', value: '25%', icon: 'redeem' },
        { label: 'Rawat Inap', value: 'Maks. 45 hari', icon: 'bed' },
        { label: 'Rawat Inap ICU', value: 'Maks. 10 hari', icon: 'monitor_heart' },
      ],
      coverageDetails: [
        { kategori: 'Ximple', manfaat: 'Rawat inap / ICU', nilai: 'Rp 150 Ribu / Rp 300 Ribu per hari' },
        { kategori: 'Xtandard', manfaat: 'Rawat inap / ICU', nilai: 'Rp 300 Ribu / Rp 600 Ribu per hari' },
        { kategori: 'Xtra', manfaat: 'Rawat inap / ICU', nilai: 'Rp 500 Ribu / Rp 1 Juta per hari' },
        { kategori: 'No Claim Bonus', manfaat: 'Diskon premi jika tidak ada klaim', nilai: '25% dari total premi dibayar' },
      ],
      pros: ['Tiga pilihan plan', 'Manfaat rawat inap dan ICU', 'No Claim Bonus 25%'],
      syarat: ['Pernyataan kesehatan wajib disetujui', 'Pengecualian dan ketentuan polis wajib dibaca', 'Data nasabah dan ahli waris harus lengkap'],
    },
    {
      slug: 'xpress',
      variant: 'Xpress',
      name: 'Bekal Proteksi',
      tagline: 'Seleksi risiko otomatis diterima',
      price: 'Rp 45.000',
      priceAmount: 45000,
      period: 'per bulan',
      highlight: 'Seleksi risiko Otomatis Diterima',
      emoji: 'bolt',
      badge: 'Xpress',
      color: '#1978B8',
      textLight: true,
      features: [
        'Harga mulai dari Rp 45.000 per bulan',
        'Seleksi risiko otomatis diterima',
        'Syarat dan ketentuan mengikuti polis',
      ],
      plans: [
        {
          code: 'xpress',
          name: 'Xpress',
          price: 'Rp 45.000',
          priceAmount: 45000,
          period: 'per bulan',
          benefits: ['Seleksi risiko otomatis diterima', 'Ketentuan manfaat mengikuti polis yang berlaku'],
        },
      ],
      headline: 'Bekal Proteksi Xpress',
      description: 'Bekal Proteksi Xpress dengan proses seleksi risiko otomatis diterima sesuai materi produk.',
      targetUser: 'Nasabah yang menginginkan proses pengajuan ringkas',
      duration: 'Mengikuti ketentuan polis',
      highlights: [
        { label: 'Harga mulai', value: 'Rp 45.000', icon: 'payments' },
        { label: 'Seleksi risiko', value: 'Otomatis diterima', icon: 'bolt' },
      ],
      coverageDetails: [
        { kategori: 'Seleksi Risiko', manfaat: 'Proses seleksi risiko', nilai: 'Otomatis diterima' },
      ],
      pros: ['Proses pengajuan ringkas', 'Seleksi risiko otomatis diterima'],
      syarat: ['Data nasabah harus lengkap', 'Ketentuan akhir mengikuti polis'],
    },
    {
      slug: 'bunda',
      variant: 'Bunda',
      name: 'Bekal Proteksi',
      tagline: 'Asuransi kehamilan tanpa medical check up!',
      price: 'Rp 125.000',
      priceAmount: 125000,
      period: 'per bulan',
      highlight: 'Bayar premi 1 tahun, perlindungan hingga 5 tahun*',
      emoji: 'pregnant_woman',
      badge: 'Bunda',
      color: '#E83E6B',
      textLight: true,
      features: [
        'Mulai Rp 125 ribu per bulan',
        'Asuransi kehamilan tanpa medical check up',
        'Bayar premi 1 tahun',
        'Perlindungan hingga 5 tahun*',
      ],
      plans: [
        {
          code: 'bunda',
          name: 'Bunda',
          price: 'Rp 125.000',
          priceAmount: 125000,
          period: 'per bulan',
          benefits: ['Asuransi kehamilan tanpa medical check up', 'Bayar premi 1 tahun, perlindungan hingga 5 tahun*'],
        },
      ],
      headline: 'Bekal Proteksi Bunda',
      description: 'Asuransi kehamilan tanpa medical check up. Bayar premi satu tahun dengan perlindungan hingga lima tahun, sesuai syarat dan ketentuan polis.',
      targetUser: 'Calon ibu yang membutuhkan proteksi kehamilan',
      duration: 'Perlindungan hingga 5 tahun*',
      highlights: [
        { label: 'Harga mulai', value: 'Rp 125 Ribu', icon: 'payments' },
        { label: 'Medical check up', value: 'Tidak diperlukan*', icon: 'verified' },
        { label: 'Masa bayar premi', value: '1 tahun', icon: 'calendar_month' },
        { label: 'Perlindungan', value: 'Hingga 5 tahun*', icon: 'shield' },
      ],
      coverageDetails: [
        { kategori: 'Kehamilan', manfaat: 'Asuransi kehamilan tanpa medical check up', nilai: 'Sesuai ketentuan polis' },
        { kategori: 'Masa Pembayaran', manfaat: 'Pembayaran premi', nilai: '1 tahun' },
        { kategori: 'Masa Perlindungan', manfaat: 'Perlindungan', nilai: 'Hingga 5 tahun*' },
      ],
      pros: ['Tanpa medical check up*', 'Masa bayar premi satu tahun'],
      syarat: ['*Syarat dan ketentuan mengikuti polis', 'Data nasabah harus lengkap'],
    },
  ];

  private readonly comparisonRows: ComparisonRow[] = [
    { fitur: 'Harga Mulai', pandai: 'Rp 168.000/bln', sehat: 'Rp 60.000/bln', xpress: 'Rp 45.000/bln', bunda: 'Rp 125.000/bln' },
    { fitur: 'Pesan Utama', pandai: 'Pengembalian Premi', sehat: 'No Claim Bonus', xpress: 'Seleksi risiko otomatis diterima', bunda: 'Tanpa medical check up*' },
    { fitur: 'Pilihan Plan', pandai: '1', sehat: 'Ximple / Xtandard / Xtra', xpress: '1', bunda: '1' },
    { fitur: 'Rawat Inap', pandai: 'Sesuai polis', sehat: 'Maks. 45 hari/tahun', xpress: 'Sesuai polis', bunda: 'Sesuai polis' },
    { fitur: 'Rawat Inap ICU', pandai: 'Sesuai polis', sehat: 'Maks. 10 hari/tahun', xpress: 'Sesuai polis', bunda: 'Sesuai polis' },
    { fitur: 'Masa Perlindungan', pandai: 'Sesuai polis', sehat: 'Dapat diperbarui tahunan', xpress: 'Sesuai polis', bunda: 'Hingga 5 tahun*' },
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
