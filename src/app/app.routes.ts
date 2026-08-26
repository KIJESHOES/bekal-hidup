import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ProdukComponent } from './pages/produk/produk.component';
import { KlaimComponent } from './pages/klaim/klaim.component';
import { TentangComponent } from './pages/tentang/tentang.component';
import { KontakComponent } from './pages/kontak/kontak.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Bekal Hidup | Perjalanan Aman, Hati pun Tenang' },
  { path: 'produk', component: ProdukComponent, title: 'Produk | Bekal Hidup' },
  { path: 'klaim', component: KlaimComponent, title: 'Klaim | Bekal Hidup' },
  { path: 'tentang', component: TentangComponent, title: 'Tentang Kami | Bekal Hidup' },
  { path: 'kontak', component: KontakComponent, title: 'Kontak | Bekal Hidup' },
  { path: '**', redirectTo: '' },
];
