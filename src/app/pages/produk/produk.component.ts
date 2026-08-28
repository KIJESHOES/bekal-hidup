import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '../../core/products.service';
import { Product, ComparisonRow } from '../../core/product.model';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-produk',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './produk.component.html',
  styleUrl: './produk.component.scss',
})
export class ProdukComponent {
  private readonly productsService = inject(ProductsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  products: Product[] = this.productsService.getAll();
  comparisonRows: ComparisonRow[] = this.productsService.getComparisonRows();
  comparisonCols: { key: 'pandai' | 'sehat' | 'xpress' | 'bunda'; label: string; color: string; icon: string }[] = [
    { key: 'pandai', label: 'Pandai', color: '#1BB3E8', icon: 'flight' },
    { key: 'sehat', label: 'Sehat', color: '#F5C400', icon: 'local_hospital' },
    { key: 'xpress', label: 'Xpress', color: '#0066B3', icon: 'bolt' },
    { key: 'bunda', label: 'Bunda', color: '#E31E24', icon: 'pregnant_woman' },
  ];

  active = signal<Product>(this.products[0]);

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const slug = params.get('pilih');
      const found = slug ? this.productsService.getBySlug(slug) : undefined;
      this.active.set(found ?? this.products[0]);
    });
  }

  select(product: Product): void {
    this.active.set(product);
  }

  selectBySlug(slug: string): void {
    const product = this.products.find((p) => p.slug === slug);
    if (product) {
      this.select(product);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  buyActiveProduct(): void {
    const slug = this.active().slug;
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { redirect: `/checkout/${slug}` } });
      return;
    }
    this.router.navigate(['/checkout', slug]);
  }

  isCheck(val: string): boolean {
    return val === '✓' || val.startsWith('✓');
  }

  isDash(val: string): boolean {
    return val === '—';
  }
}
