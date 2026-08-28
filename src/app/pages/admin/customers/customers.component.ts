import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CrmService } from '../../../core/crm.service';
import { CrmCustomer } from '../../../core/models/crm.model';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.scss',
})
export class CustomersComponent {
  private readonly crm = inject(CrmService);

  loading = signal(true);
  customers = signal<CrmCustomer[]>([]);
  search = signal('');
  updatingId = signal<string | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.crm.getCustomers({ q: this.search() || undefined }).subscribe({
      next: (res) => {
        this.customers.set(res.customers);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.load();
  }

  toggleStatus(customer: CrmCustomer): void {
    const nextStatus = customer.status === 'active' ? 'inactive' : 'active';
    this.updatingId.set(customer.id);
    this.crm.updateCustomerStatus(customer.id, nextStatus).subscribe({
      next: () => {
        this.customers.update((list) => list.map((c) => (c.id === customer.id ? { ...c, status: nextStatus } : c)));
        this.updatingId.set(null);
      },
      error: () => this.updatingId.set(null),
    });
  }
}
