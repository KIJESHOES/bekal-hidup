import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CrmService } from '../../../core/crm.service';
import { CrmContact } from '../../../core/models/crm.model';

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.scss',
})
export class LeadsComponent {
  private readonly crm = inject(CrmService);

  loading = signal(true);
  contacts = signal<CrmContact[]>([]);
  statusFilter = signal<string>('');
  updatingId = signal<string | null>(null);
  expandedId = signal<string | null>(null);

  statusOptions = ['baru', 'ditindaklanjuti', 'selesai'];
  statusLabels: Record<string, string> = {
    baru: 'Baru',
    ditindaklanjuti: 'Ditindaklanjuti',
    selesai: 'Selesai',
  };

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.crm.getContacts(this.statusFilter() || undefined).subscribe({
      next: (res) => {
        this.contacts.set(res.contacts);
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

  updateStatus(contact: CrmContact, status: string): void {
    if (status === contact.status) return;
    this.updatingId.set(contact.id);
    this.crm.updateContactStatus(contact.id, status).subscribe({
      next: () => {
        this.contacts.update((list) => list.map((c) => (c.id === contact.id ? { ...c, status: status as CrmContact['status'] } : c)));
        this.updatingId.set(null);
      },
      error: () => this.updatingId.set(null),
    });
  }

  statusColor(status: string): string {
    const map: Record<string, string> = {
      baru: 'bg-sky/10 text-sky',
      ditindaklanjuti: 'bg-secondary/10 text-secondary',
      selesai: 'bg-green-100 text-green-700',
    };
    return map[status] || 'bg-muted text-muted-foreground';
  }
}
