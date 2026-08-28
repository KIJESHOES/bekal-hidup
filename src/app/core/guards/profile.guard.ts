import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';

export const profileCompleteGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated() || !auth.isCustomer()) {
    return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
  }

  if (auth.user()?.profileComplete) return true;

  return router.createUrlTree(['/akun/profil'], {
    queryParams: {
      next: state.url,
      notice: 'Lengkapi data nasabah dan ahli waris sebelum membeli polis.',
    },
  });
};
