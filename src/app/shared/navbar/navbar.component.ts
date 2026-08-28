import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  readonly auth = inject(AuthService);

  mobileOpen = signal(false);
  userMenuOpen = signal(false);

  navLinks = [
    { label: 'Beranda', path: '/' },
    { label: 'Produk', path: '/produk' },
    { label: 'Klaim', path: '/klaim' },
    { label: 'Tentang Kami', path: '/tentang' },
    { label: 'Kontak', path: '/kontak' },
  ];

  toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((v) => !v);
  }

  closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }

  logout(): void {
    this.closeUserMenu();
    this.closeMobile();
    this.auth.logout();
  }
}
