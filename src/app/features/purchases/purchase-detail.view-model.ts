import { computed, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { describeError } from '../../core/api-error';
import { PurchaseRepository } from '../../data/purchase.repository';
import { Purchase } from '../../models/purchase.model';
import { SessionService } from '../../services/session.service';

@Injectable()
export class PurchaseDetailViewModel {
  private readonly repository = inject(PurchaseRepository);
  private readonly session = inject(SessionService);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  readonly purchase = signal<Purchase | null>(null);
  readonly cancelled = computed(() => this.purchase()?.status === 'Cancelled');
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly supplier = signal('');
  readonly note = signal('');

  load(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.repository.get(this.session.businessId(), this.id).subscribe({
      next: purchase => { this.show(purchase); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No pudimos cargar la compra.')); this.loading.set(false); }
    });
  }

  save(): void {
    const supplierName = this.supplier().trim();
    if (!supplierName || supplierName.length > 120) { this.error.set('Escribe el proveedor (máximo 120 caracteres).'); return; }
    this.run(this.repository.update(this.session.businessId(), this.id, { supplierName, note: this.note().trim() || null }),
      'Cambios guardados.', 'No se pudo guardar la compra.');
  }

  cancel(): void {
    this.run(this.repository.cancel(this.session.businessId(), this.id),
      'Compra cancelada. Las existencias se restaron.', 'No se pudo cancelar la compra.');
  }

  private run(request: Observable<Purchase>, message: string, fallback: string): void {
    if (this.busy()) return;
    this.error.set('');
    this.message.set('');
    this.busy.set(true);
    request.subscribe({
      next: purchase => { this.busy.set(false); this.show(purchase); this.message.set(message); },
      error: error => { this.busy.set(false); this.error.set(describeError(error, fallback)); }
    });
  }

  private show(purchase: Purchase): void {
    this.purchase.set(purchase);
    this.supplier.set(purchase.supplierName);
    this.note.set(purchase.note ?? '');
  }
}
