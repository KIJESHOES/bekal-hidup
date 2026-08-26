import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-tentang',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './tentang.component.html',
  styleUrl: './tentang.component.scss',
})
export class TentangComponent {
  stats = [
    { value: '1,2 Juta+', label: 'Nasabah Aktif' },
    { value: '40+ Tahun', label: 'Pengalaman' },
    { value: '150+', label: 'Negara Cakupan' },
    { value: '5.000+', label: 'RS Mitra Cashless' },
  ];

  values = [
    { icon: 'verified_user', title: 'Terpercaya', desc: 'Terdaftar dan diawasi oleh OJK, memberikan kepastian hukum dan perlindungan bagi setiap nasabah.' },
    { icon: 'diversity_3', title: 'Berpusat pada Nasabah', desc: 'Setiap produk dirancang berdasarkan kebutuhan nyata pelaku perjalanan Indonesia.' },
    { icon: 'bolt', title: 'Cepat & Transparan', desc: 'Proses pembelian polis dan pengajuan klaim yang jelas, tanpa proses berbelit.' },
    { icon: 'public', title: 'Jangkauan Global', desc: 'Perlindungan yang menyertai Anda di lebih dari 150 negara di seluruh dunia.' },
  ];

  milestones = [
    { year: '1974', desc: 'Awal berdirinya perusahaan sebagai perusahaan asuransi jiwa nasional.' },
    { year: '2003', desc: 'Bermitra dengan Dai-ichi Life Jepang untuk memperkuat jaringan global.' },
    { year: '2018', desc: 'Meluncurkan layanan digital untuk mempermudah akses polis dan klaim.' },
    { year: '2026', desc: 'Menghadirkan Bekal Hidup, platform asuransi perjalanan digital terpadu.' },
  ];

  badges = ['OJK', 'AAJI', 'ISO'];
}
