import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-account-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './account-layout.component.html',
  styleUrl: './account-layout.component.scss',
})
export class AccountLayoutComponent {
  readonly auth = inject(AuthService);

  links = [
    { label: 'Ringkasan', path: '/akun', icon: 'space_dashboard', exact: true },
    { label: 'Profil', path: '/akun/profil', icon: 'person', exact: false },
    { label: 'Polis Saya', path: '/akun/polis', icon: 'description', exact: false },
    { label: 'Ubah Kata Sandi', path: '/akun/password', icon: 'lock_reset', exact: false },
  ];

  logout(): void {
    this.auth.logout('/');
  }
}
