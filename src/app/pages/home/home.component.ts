import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ProductsService } from '../../core/products.service';
import { Product } from '../../core/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly productsService = inject(ProductsService);
  private readonly router = inject(Router);

  products: Product[] = this.productsService.getAll();

  heroStats = [
    { val: '4', label: 'Pilihan Produk Proteksi' },
    { val: 'Online', label: 'Proses Pembelian Praktis' },
    { val: 'Fleksibel', label: 'Proteksi Sesuai Kebutuhan' },
  ];

  bannerItems = [
    { label: 'Pandai', sub: 'Rp 168.000/bln', color: '#1BB3E8', slug: 'pandai' },
    { label: 'Sehat', sub: 'Rp 60.000/bln', color: '#FFD100', slug: 'sehat' },
    { label: 'Xpress', sub: 'Rp 45.000/bln', color: '#0066B3', slug: 'xpress' },
    { label: 'Bunda', sub: 'Rp 125.000/bln', color: '#E31E24', slug: 'bunda' },
  ];

  benefits = [
    { icon: 'person', title: 'Profil Nasabah', desc: 'Data diri dan ahli waris dapat dilengkapi dan diperbarui melalui akun nasabah.' },
    { icon: 'health_and_safety', title: 'Pernyataan Kesehatan', desc: 'Pernyataan kesehatan ditampilkan sebelum pengajuan dapat dilanjutkan.' },
    { icon: 'fact_check', title: 'Manfaat & Pengecualian', desc: 'Ringkasan manfaat, pengecualian, dan ketentuan dibaca sebelum persetujuan.' },
    { icon: 'payments', title: 'Demo Pembayaran', desc: 'Demo dapat mensimulasikan transaksi berhasil, pending, atau gagal tanpa uang asli.' },
    { icon: 'description', title: 'Riwayat Polis', desc: 'Polis yang diterbitkan tercatat pada akun nasabah setelah pembayaran berhasil.' },
    { icon: 'admin_panel_settings', title: 'CRM Admin', desc: 'Admin mengelola nasabah, polis, pembayaran, klaim, dan leads melalui portal terpisah.' },
  ];

  steps = [
    { num: '01', title: 'Pilih Produk', desc: 'Pilih Bekal Proteksi dan plan yang akan diajukan.', color: 'bg-sky' },
    { num: '02', title: 'Lengkapi Profil', desc: 'Isi data nasabah dan minimal satu ahli waris pada akun Anda.', color: 'bg-accent' },
    { num: '03', title: 'Baca & Setujui', desc: 'Tinjau pernyataan kesehatan, manfaat, pengecualian, dan persetujuan pengajuan.', color: 'bg-primary' },
    { num: '04', title: 'Pembayaran', desc: 'Lanjutkan ke pembayaran sandbox. Polis diterbitkan setelah status berhasil.', color: 'bg-secondary' },
  ];



  goToDetail(slug: string): void {
    this.router.navigate(['/produk'], { queryParams: { pilih: slug } });
  }

  goToCheckout(slug: string): void {
    this.router.navigate(['/checkout', slug]);
  }
}
