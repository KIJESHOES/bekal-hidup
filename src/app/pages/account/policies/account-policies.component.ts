import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CrmService } from '../../../core/crm.service';
import { PaymentOrder, PaymentService } from '../../../core/payment.service';
import { CrmPolicy } from '../../../core/models/crm.model';

@Component({
  selector: 'app-account-policies',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './account-policies.component.html',
})
export class AccountPoliciesComponent {
  private readonly crm = inject(CrmService);
  private readonly paymentsService = inject(PaymentService);

  policies = signal<CrmPolicy[]>([]);
  payments = signal<PaymentOrder[]>([]);
  loading = signal(true);

  constructor() {
    this.crm.getPolicies().subscribe({
      next: ({ policies }) => {
        this.policies.set(policies);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.paymentsService.getMyPayments().subscribe({ next: ({ orders }) => this.payments.set(orders) });
  }

  formatDate(value?: string | null): string {
    if (!value) return '-';
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
  }

  formatAmount(value: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
  }

  statusLabel(status: string): string {
    return ({ active: 'Aktif', pending: 'Menunggu', expired: 'Berakhir', cancelled: 'Dibatalkan', paid: 'Berhasil', failed: 'Gagal', challenge: 'Ditinjau' } as Record<string, string>)[status] || status;
  }
}
