import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CrmService } from '../../../core/crm.service';
import { DashboardStats } from '../../../core/models/crm.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly crm = inject(CrmService);

  loading = signal(true);
  error = signal<string | null>(null);
  stats = signal<DashboardStats | null>(null);

  statusLabels: Record<string, string> = {
    baru: 'Baru',
    diverifikasi: 'Diverifikasi',
    diproses: 'Diproses',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak',
    selesai: 'Selesai',
    ditindaklanjuti: 'Ditindaklanjuti',
  };

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.crm.getDashboardStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Gagal memuat data dashboard.');
        this.loading.set(false);
      },
    });
  }

  money(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  }

  statusColor(status: string): string {
    const map: Record<string, string> = {
      baru: 'bg-sky/10 text-sky',
      diverifikasi: 'bg-sky/10 text-secondary',
      diproses: 'bg-secondary/10 text-secondary',
      disetujui: 'bg-green-100 text-green-700',
      ditolak: 'bg-primary/10 text-primary',
      selesai: 'bg-secondary/10 text-secondary',
      ditindaklanjuti: 'bg-secondary/10 text-secondary',
      paid: 'bg-green-100 text-green-700',
      pending: 'bg-accent/30 text-[#7A5A00]',
      challenge: 'bg-orange-100 text-orange-700',
      failed: 'bg-primary/10 text-primary',
      expired: 'bg-muted text-muted-foreground',
      cancelled: 'bg-muted text-muted-foreground',
    };
    return map[status] || 'bg-muted text-muted-foreground';
  }
}
