import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CrmService } from '../../../core/crm.service';
import { CrmPolicy } from '../../../core/models/crm.model';

@Component({
  selector: 'app-policies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './policies.component.html',
  styleUrl: './policies.component.scss',
})
export class PoliciesComponent {
  private readonly crm = inject(CrmService);

  loading = signal(true);
  policies = signal<CrmPolicy[]>([]);
  updatingId = signal<string | null>(null);

  statusOptions = ['pending', 'active', 'expired', 'cancelled'];
  statusLabels: Record<string, string> = {
    pending: 'Menunggu',
    active: 'Aktif',
    expired: 'Kedaluwarsa',
    cancelled: 'Dibatalkan',
  };

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.crm.getPolicies().subscribe({
      next: (res) => {
        this.policies.set(res.policies);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  updateStatus(policy: CrmPolicy, status: string): void {
    if (status === policy.status) return;
    this.updatingId.set(policy.id);
    this.crm.updatePolicyStatus(policy.id, status).subscribe({
      next: () => {
        this.policies.update((list) => list.map((p) => (p.id === policy.id ? { ...p, status: status as CrmPolicy['status'] } : p)));
        this.updatingId.set(null);
      },
      error: () => this.updatingId.set(null),
    });
  }

  statusColor(status: string): string {
    const map: Record<string, string> = {
      pending: 'bg-sky/10 text-secondary',
      active: 'bg-green-100 text-green-700',
      expired: 'bg-muted text-muted-foreground',
      cancelled: 'bg-primary/10 text-primary',
    };
    return map[status] || 'bg-muted text-muted-foreground';
  }
}
