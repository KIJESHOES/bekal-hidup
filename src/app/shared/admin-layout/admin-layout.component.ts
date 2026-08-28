import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);

  mobileOpen = signal(false);

  navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard' },
    { label: 'Nasabah', path: '/admin/customers', icon: 'group' },
    { label: 'Polis', path: '/admin/policies', icon: 'shield_person' },
    { label: 'Pembayaran', path: '/admin/payments', icon: 'payments' },
    { label: 'Klaim', path: '/admin/claims', icon: 'assignment' },
    { label: 'Leads / Kontak', path: '/admin/leads', icon: 'contact_mail' },
  ];

  toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }

  logout(): void {
    this.auth.logout('/admin/login');
  }
}
