import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CrmService } from '../../../core/crm.service';
import { CrmClaim } from '../../../core/models/crm.model';

@Component({
  selector: 'app-claims',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './claims.component.html',
  styleUrl: './claims.component.scss',
})
export class ClaimsComponent {
  private readonly crm = inject(CrmService);

  loading = signal(true);
  claims = signal<CrmClaim[]>([]);
  statusFilter = signal<string>('');
  updatingId = signal<string | null>(null);
  expandedId = signal<string | null>(null);

  statusOptions = ['baru', 'diverifikasi', 'diproses', 'disetujui', 'ditolak', 'selesai'];
  statusLabels: Record<string, string> = {
    baru: 'Baru',
    diverifikasi: 'Diverifikasi',
    diproses: 'Diproses',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak',
    selesai: 'Selesai',
  };

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.crm.getClaims(this.statusFilter() || undefined).subscribe({
      next: (res) => {
        this.claims.set(res.claims);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onFilterChange(value: string): void {
    this.statusFilter.set(value);
    this.load();
  }

  toggleExpand(id: string): void {
    this.expandedId.set(this.expandedId() === id ? null : id);
  }

  updateStatus(claim: CrmClaim, status: string): void {
    if (status === claim.status) return;
    this.updatingId.set(claim.id);
    this.crm.updateClaimStatus(claim.id, status).subscribe({
      next: () => {
        this.claims.update((list) => list.map((c) => (c.id === claim.id ? { ...c, status: status as CrmClaim['status'] } : c)));
        this.updatingId.set(null);
      },
      error: () => this.updatingId.set(null),
    });
  }

  statusColor(status: string): string {
    const map: Record<string, string> = {
      baru: 'bg-sky/10 text-sky',
      diverifikasi: 'bg-sky/10 text-secondary',
      diproses: 'bg-secondary/10 text-secondary',
      disetujui: 'bg-green-100 text-green-700',
      ditolak: 'bg-primary/10 text-primary',
      selesai: 'bg-secondary/10 text-secondary',
    };
    return map[status] || 'bg-muted text-muted-foreground';
  }
}
