import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductsService } from '../../core/products.service';
import { Product } from '../../core/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly productsService = inject(ProductsService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  products: Product[] = this.productsService.getAll();

  heroStats = [
    { val: '1,2 Juta+', label: 'Nasabah Aktif' },
    { val: '150+', label: 'Negara Terlindungi' },
    { val: '40+ Tahun', label: 'Pengalaman' },
  ];

  bannerItems = [
    { label: 'Pandai', sub: 'Rp 68.000/bln', color: '#1BB3E8', slug: 'pandai' },
    { label: 'Sehat', sub: 'Rp 45.000/bln', color: '#FFD100', slug: 'sehat' },
    { label: 'Xpress', sub: 'Rp 29.000/trip', color: '#0066B3', slug: 'xpress' },
    { label: 'Bunda', sub: 'Rp 55.000/bln', color: '#E31E24', slug: 'bunda' },
  ];

  benefits = [
    { icon: 'public', title: 'Berlaku di 150+ Negara', desc: 'Perlindungan menyeluruh saat bepergian ke seluruh penjuru dunia tanpa batas wilayah.' },
    { icon: 'schedule', title: 'Klaim 24 Jam x 7 Hari', desc: 'Layanan klaim kapan saja dan di mana saja. Tim kami siap membantu sepanjang waktu.' },
    { icon: 'bolt', title: 'Proses Klaim Cepat', desc: 'Klaim diproses dalam 5 hari kerja. Pembayaran langsung ke rekening Anda.' },
    { icon: 'shield_person', title: 'Terdaftar & Diawasi OJK', desc: 'Panin Dai-ichi Life diawasi penuh oleh Otoritas Jasa Keuangan (OJK) Indonesia.' },
    { icon: 'group', title: '1,2 Juta+ Nasabah', desc: 'Dipercaya oleh jutaan keluarga Indonesia selama lebih dari 40 tahun.' },
    { icon: 'favorite', title: 'Cashless di 5.000+ RS', desc: 'Akses cashless di ribuan rumah sakit rekanan di dalam dan luar negeri.' },
  ];

  steps = [
    { num: '01', title: 'Pilih Produk', desc: 'Pilih paket proteksi perjalanan yang sesuai dengan kebutuhan dan anggaran Anda.', color: 'bg-sky' },
    { num: '02', title: 'Isi Data', desc: 'Lengkapi data diri dan detail perjalanan Anda secara online dalam waktu 5 menit.', color: 'bg-accent' },
    { num: '03', title: 'Bayar Premi', desc: 'Bayar via transfer bank, kartu kredit, dompet digital, atau minimarket terdekat.', color: 'bg-primary' },
    { num: '04', title: 'Polis Aktif', desc: 'Polis langsung aktif dan dikirim ke email Anda. Siap melindungi perjalanan!', color: 'bg-secondary' },
  ];

  testimonials = [
    { name: 'Sari Dewi', loc: 'Jakarta', stars: 5, text: 'Klaim sangat mudah! Saat sakit di Tokyo, tim Panin Dai-ichi langsung bantu koordinasi rumah sakit dan bayar biaya medis.', product: 'Pandai', avatar: 'SD', color: 'bg-sky' },
    { name: 'Budi Santoso', loc: 'Surabaya', stars: 5, text: 'Penerbangan tertunda 8 jam di Singapura, kompensasi keterlambatan cair dalam 2 hari kerja. Prosesnya mudah lewat aplikasi.', product: 'Xpress', avatar: 'BS', color: 'bg-accent' },
    { name: 'Mega Putri', loc: 'Bali', stars: 5, text: 'Sebagai ibu hamil yang sering traveling, Proteksi Bunda bikin saya tenang. Harga terjangkau, manfaatnya lengkap!', product: 'Bunda', avatar: 'MP', color: 'bg-primary' },
  ];

  premiForm = this.fb.group({
    destination: ['', Validators.required],
    departDate: ['', Validators.required],
    returnDate: ['', Validators.required],
    participants: ['1 Orang (Individu)', Validators.required],
  });

  submitPremiForm(): void {
    if (this.premiForm.invalid) {
      this.premiForm.markAllAsTouched();
      return;
    }
    this.router.navigate(['/produk']);
  }

  goToDetail(slug: string): void {
    this.router.navigate(['/produk'], { queryParams: { pilih: slug } });
  }
}
