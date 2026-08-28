import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountService } from '../../../core/account.service';
import { CrmService } from '../../../core/crm.service';
import { CrmPolicy } from '../../../core/models/crm.model';
import { CustomerProfile } from '../../../core/models/user.model';

@Component({
  selector: 'app-account-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './account-overview.component.html',
})
export class AccountOverviewComponent {
  private readonly account = inject(AccountService);
  private readonly crm = inject(CrmService);

  profile = signal<CustomerProfile | null>(null);
  policies = signal<CrmPolicy[]>([]);
  loading = signal(true);

  constructor() {
    this.account.getProfile().subscribe({
      next: ({ profile }) => {
        this.profile.set(profile);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.crm.getPolicies().subscribe({
      next: ({ policies }) => this.policies.set(policies.slice(0, 4)),
    });
  }

  statusLabel(status: string): string {
    return ({ active: 'Aktif', pending: 'Menunggu', expired: 'Berakhir', cancelled: 'Dibatalkan' } as Record<string, string>)[status] || status;
  }
}
