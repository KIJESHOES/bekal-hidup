import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaymentOrder, PaymentService } from '../../../core/payment.service';

@Component({
  selector: 'app-admin-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
})
export class PaymentsComponent {
  private readonly payments = inject(PaymentService);

  loading = signal(true);
  error = signal<string | null>(null);
  orders = signal<PaymentOrder[]>([]);
  status = '';

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.payments.getPayments(this.status || undefined).subscribe({
      next: ({ orders }) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Gagal memuat transaksi pembayaran.');
        this.loading.set(false);
      },
    });
  }

  money(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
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
