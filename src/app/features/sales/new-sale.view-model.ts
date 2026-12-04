import { computed, inject, Injectable, signal } from '@angular/core';
import { describeRetryableError, errorStatus } from '../../core/api-error';
import { MAX_QUANTITY, sumMoney } from '../../core/numbers';
import { RequestKey } from '../../core/request-key';
import { SaleRepository } from '../../data/sale.repository';
import { Product } from '../../models/product.model';
import { PaymentMethod } from '../../models/sale.model';
import { OrderDraftViewModel } from '../shared/order-draft.view-model';

@Injectable()
export class NewSaleViewModel extends OrderDraftViewModel {
  private readonly repository = inject(SaleRepository);
  private readonly requestKey = new RequestKey();

  readonly method = signal<PaymentMethod>('cash');
  readonly total = computed(() => sumMoney(this.lines().map(line => ({ amount: line.product.price, quantity: line.quantity }))));

  protected accepts(product: Product): boolean { return product.isActive; }
  amount(product: Product): number { return product.price; }
  limit(product: Product): number { return product.trackStock ? product.stock : MAX_QUANTITY; }

  save(): void {
    if (this.busy()) return;
    const lines = this.lines();
    const short = lines.find(line => line.quantity > this.limit(line.product));
    if (!lines.length) { this.error.set('Elige al menos un producto.'); return; }
    if (short) { this.error.set(`Solo hay ${this.limit(short.product)} de ${short.product.name}. Vuelve y ajusta la cantidad.`); return; }
    const sale = {
      discount: 0, customerName: null, customerPhone: null,
      items: lines.map(line => ({ productId: line.product.id, quantity: line.quantity })),
      payments: [{ method: this.method(), amount: this.total(), reference: null }]
    };
    this.error.set('');
    this.busy.set(true);
    this.repository.create(this.session.businessId(), { ...sale, clientRequestId: this.requestKey.for(sale) }).subscribe({
      // La lista se vuelve a pedir al servidor: la venta solo aparece si de verdad se guardó.
      next: () => this.finish(),
      error: error => {
        this.busy.set(false);
        this.error.set(describeRetryableError(error, 'No se pudo registrar la venta. Revisa los productos.'));
        // El servidor manda: si cambió un precio o una existencia, se muestran los valores actuales.
        if (errorStatus(error) === 400) this.load();
      }
    });
  }
}
