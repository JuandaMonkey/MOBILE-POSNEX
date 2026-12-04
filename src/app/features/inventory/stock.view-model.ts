import { inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { describeError, describeRetryableError } from '../../core/api-error';
import { parseQuantity } from '../../core/numbers';
import { RequestKey } from '../../core/request-key';
import { ProductRepository } from '../../data/product.repository';
import { StockMovementRepository } from '../../data/stock-movement.repository';
import { Product } from '../../models/product.model';
import { MovementType, StockMovement } from '../../models/stock-movement.model';
import { SessionService } from '../../services/session.service';

const LABELS: Record<StockMovement['type'], string> = { Initial: 'Existencia inicial', Entry: 'Entrada', Exit: 'Salida' };

@Injectable()
export class StockViewModel {
  private readonly products = inject(ProductRepository);
  private readonly repository = inject(StockMovementRepository);
  private readonly session = inject(SessionService);
  private readonly requestKey = new RequestKey();

  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  readonly product = signal<Product | null>(null);
  readonly movements = signal<StockMovement[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly type = signal<MovementType>('Entry');
  readonly quantity = signal('');
  readonly note = signal('');

  load(): void {
    const businessId = this.session.businessId();
    this.loadError.set('');
    forkJoin({ product: this.products.get(businessId, this.id), movements: this.repository.list(businessId, this.id) }).subscribe({
      next: ({ product, movements }) => { this.product.set(product); this.movements.set(movements); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No pudimos cargar las existencias.')); this.loading.set(false); }
    });
  }

  register(): void {
    if (this.busy()) return;
    const quantity = parseQuantity(this.quantity());
    const available = this.product()?.stock ?? 0;
    if (!quantity) { this.error.set('Escribe una cantidad entera mayor que cero.'); return; }
    if (this.type() === 'Exit' && quantity > available) { this.error.set(`No alcanzan las existencias. Disponibles: ${available}.`); return; }
    const movement = { type: this.type(), quantity, note: this.note().trim() || null };
    this.error.set('');
    this.busy.set(true);
    this.repository.create(this.session.businessId(), this.id, { ...movement, clientRequestId: this.requestKey.for(movement) }).subscribe({
      next: () => {
        this.requestKey.reset();
        this.busy.set(false);
        this.quantity.set('');
        this.note.set('');
        this.load();
      },
      error: error => { this.busy.set(false); this.error.set(describeRetryableError(error, 'No se pudo registrar el movimiento.')); }
    });
  }

  label(movement: StockMovement): string { return LABELS[movement.type]; }
}
