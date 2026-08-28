import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ProdukComponent } from './pages/produk/produk.component';
import { KlaimComponent } from './pages/klaim/klaim.component';
import { TentangComponent } from './pages/tentang/tentang.component';
import { KontakComponent } from './pages/kontak/kontak.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { AdminLayoutComponent } from './shared/admin-layout/admin-layout.component';
import { AdminLoginComponent } from './pages/admin/login/admin-login.component';
import { AccountLayoutComponent } from './shared/account-layout/account-layout.component';
import { AccountOverviewComponent } from './pages/account/overview/account-overview.component';
import { AccountProfileComponent } from './pages/account/profile/account-profile.component';
import { AccountPoliciesComponent } from './pages/account/policies/account-policies.component';
import { AccountPasswordComponent } from './pages/account/password/account-password.component';
import { DashboardComponent } from './pages/admin/dashboard/dashboard.component';
import { CustomersComponent } from './pages/admin/customers/customers.component';
import { ClaimsComponent } from './pages/admin/claims/claims.component';
import { LeadsComponent } from './pages/admin/leads/leads.component';
import { PoliciesComponent } from './pages/admin/policies/policies.component';
import { PaymentsComponent } from './pages/admin/payments/payments.component';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { profileCompleteGuard } from './core/guards/profile.guard';
import { adminLoginGuard, publicPortalGuard } from './core/guards/public.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, canActivate: [publicPortalGuard], title: 'Bekal Hidup | Bekal Proteksi' },
  { path: 'produk', component: ProdukComponent, canActivate: [publicPortalGuard], title: 'Produk | Bekal Hidup' },
  { path: 'klaim', component: KlaimComponent, canActivate: [publicPortalGuard], title: 'Klaim | Bekal Hidup' },
  { path: 'tentang', component: TentangComponent, canActivate: [publicPortalGuard], title: 'Tentang Kami | Bekal Hidup' },
  { path: 'kontak', component: KontakComponent, canActivate: [publicPortalGuard], title: 'Kontak | Bekal Hidup' },
  { path: 'login', component: LoginComponent, canActivate: [publicPortalGuard], title: 'Masuk | Bekal Hidup' },
  { path: 'register', component: RegisterComponent, canActivate: [publicPortalGuard], title: 'Daftar | Bekal Hidup' },
  { path: 'checkout/:slug', component: CheckoutComponent, canActivate: [publicPortalGuard, authGuard, profileCompleteGuard], title: 'Pengajuan Polis | Bekal Hidup' },
  {
    path: 'akun',
    component: AccountLayoutComponent,
    canActivate: [publicPortalGuard, authGuard],
    children: [
      { path: '', component: AccountOverviewComponent, title: 'Akun Saya | Bekal Hidup' },
      { path: 'profil', component: AccountProfileComponent, title: 'Profil Nasabah | Bekal Hidup' },
      { path: 'polis', component: AccountPoliciesComponent, title: 'Polis Saya | Bekal Hidup' },
      { path: 'password', component: AccountPasswordComponent, title: 'Ubah Kata Sandi | Bekal Hidup' },
    ],
  },
  { path: 'admin/login', component: AdminLoginComponent, canActivate: [adminLoginGuard], title: 'Admin Login | Bekal Hidup' },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent, title: 'Dashboard CRM | Bekal Hidup' },
      { path: 'customers', component: CustomersComponent, title: 'Nasabah | CRM Bekal Hidup' },
      { path: 'policies', component: PoliciesComponent, title: 'Polis | CRM Bekal Hidup' },
      { path: 'payments', component: PaymentsComponent, title: 'Pembayaran | CRM Bekal Hidup' },
      { path: 'claims', component: ClaimsComponent, title: 'Klaim | CRM Bekal Hidup' },
      { path: 'leads', component: LeadsComponent, title: 'Leads | CRM Bekal Hidup' },
    ],
  },
  { path: '**', redirectTo: '' },
];
