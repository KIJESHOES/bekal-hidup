import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '../../core/products.service';
import { Product, ComparisonRow } from '../../core/product.model';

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

  isCheck(val: string): boolean {
    return val === '✓' || val.startsWith('✓');
  }

  isDash(val: string): boolean {
    return val === '—';
  }
}
