import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError } from '../../core/api-error';
import { ProductRepository } from '../../data/product.repository';
import { isLowStock, matchesProduct, Product } from '../../models/product.model';
import { SessionService } from '../../services/session.service';

@Injectable()
export class InventoryViewModel {
  private readonly repository = inject(ProductRepository);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly business = this.session.business;
  readonly products = signal<Product[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly filtered = computed(() => this.products().filter(product => matchesProduct(product, this.query())));
  readonly lowStock = computed(() => this.products().filter(product => product.isActive && isLowStock(product)).length);

  load(): void {
    this.loading.set(this.products().length === 0);
    this.error.set('');
    this.repository.list(this.session.businessId()).subscribe({
      next: items => { this.products.set(items); this.loading.set(false); },
      error: error => { this.error.set(describeError(error, 'No pudimos cargar los productos.')); this.loading.set(false); }
    });
  }

  isLow(product: Product): boolean { return isLowStock(product); }
  search(text: string): void { this.query.set(text); }
  create(): void { this.router.navigateByUrl('/products/new'); }
  open(product: Product): void { this.router.navigate(['/products', product.id]); }
  showCategories(): void { this.router.navigateByUrl('/categories'); }
}
