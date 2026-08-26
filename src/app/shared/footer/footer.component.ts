import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  year = new Date().getFullYear();

  productLinks = [
    'Proteksi Perjalanan Pandai',
    'Proteksi Perjalanan Sehat',
    'Proteksi Perjalanan Xpress',
    'Proteksi Perjalanan Bunda',
  ];

  companyLinks = ['Tentang Kami', 'Karier', 'Berita & Artikel', 'CSR', 'Agen Mitra'];

  helpLinks = ['Cara Klaim', 'FAQ', 'Kebijakan Privasi', 'Syarat & Ketentuan'];

  badges = ['OJK', 'AAJI', 'ISO'];
}
