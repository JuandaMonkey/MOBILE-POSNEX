import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError } from '../../core/api-error';
import { ProductRepository } from '../../data/product.repository';
import { Product } from '../../models/product.model';
import { CameraPermissionService } from '../../services/camera-permission.service';
import { SessionService } from '../../services/session.service';

/** Resultado de intentar abrir el escáner; la vista decide qué aviso mostrar. */
export type ScanStep = 'opened' | 'cancelled' | 'denied' | 'unavailable';

@Injectable()
export class ProductsViewModel {
  private readonly repository = inject(ProductRepository);
  private readonly camera = inject(CameraPermissionService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly business = this.session.business;
  readonly products = signal<Product[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly filtered = computed(() => {
    const term = this.query().trim().toLowerCase();
    return term
      ? this.products().filter(p => [p.name, p.brand, p.sku, p.barcode].some(value => value?.toLowerCase().includes(term)))
      : this.products();
  });

  load(): void {
    const business = this.session.business();
    if (!business) return;
    this.loading.set(true);
    this.error.set('');
    this.repository.listActive(business.id).subscribe({
      next: items => { this.products.set(items); this.loading.set(false); },
      error: error => { this.error.set(describeError(error, 'No pudimos cargar los productos.')); this.loading.set(false); }
    });
  }

  search(text: string): void { this.query.set(text); }

  /** Pide la cámara solo al escanear; `explain` muestra el motivo antes del aviso del sistema. */
  async scan(explain: () => Promise<boolean>): Promise<ScanStep> {
    let state = await this.camera.refresh();
    if (state === 'prompt') {
      if (!await explain()) return 'cancelled';
      state = await this.camera.request();
    }
    if (state === 'granted') { this.router.navigateByUrl('/scan'); return 'opened'; }
    // Tras la primera negativa Android informa `prompt`, no `denied`; para el usuario es lo mismo.
    return state === 'unavailable' ? 'unavailable' : 'denied';
  }

  openSettings(): void { void this.camera.openSettings(); }
}
