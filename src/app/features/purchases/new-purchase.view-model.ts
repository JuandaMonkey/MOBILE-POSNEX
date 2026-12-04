import { computed, inject, Injectable, signal } from '@angular/core';
import { describeRetryableError } from '../../core/api-error';
import { MAX_QUANTITY, parseMoney, sumMoney } from '../../core/numbers';
import { RequestKey } from '../../core/request-key';
import { PurchaseRepository } from '../../data/purchase.repository';
import { Product } from '../../models/product.model';
import { OrderDraftViewModel } from '../shared/order-draft.view-model';

@Injectable()
export class NewPurchaseViewModel extends OrderDraftViewModel {
  private readonly repository = inject(PurchaseRepository);
  private readonly requestKey = new RequestKey();
  /** Costos corregidos por el usuario; los demás usan el costo actual del producto. */
  private readonly costs = signal<ReadonlyMap<string, string>>(new Map());

  readonly supplier = signal('');
  readonly note = signal('');
  readonly total = computed(() => sumMoney(this.lines().map(line => ({ amount: parseMoney(this.cost(line.product)) ?? 0, quantity: line.quantity }))));

  protected accepts(): boolean { return true; }
  amount(product: Product): number { return product.cost; }
  limit(): number { return MAX_QUANTITY; }

  cost(product: Product): string { return this.costs().get(product.id) ?? String(product.cost); }
  setCost(product: Product, text: string): void { this.costs.update(current => new Map(current).set(product.id, text)); }

  save(): void {
    if (this.busy()) return;
    const supplierName = this.supplier().trim();
    const items = this.lines().map(line => ({ productId: line.product.id, quantity: line.quantity, unitCost: parseMoney(this.cost(line.product)) }));
    const wrong = this.lines().find(line => parseMoney(this.cost(line.product)) === null);
    if (!items.length) { this.error.set('Elige al menos un producto.'); return; }
    if (items.length > 100) { this.error.set('Una compra admite hasta 100 productos distintos.'); return; }
    if (wrong) { this.error.set(`Revisa el costo de ${wrong.product.name}: usa hasta dos decimales, sin comas de miles.`); return; }
    if (!supplierName || supplierName.length > 120) { this.error.set('Escribe el proveedor (máximo 120 caracteres).'); return; }
    const purchase = { supplierName, note: this.note().trim() || null, items: items.map(item => ({ ...item, unitCost: item.unitCost ?? 0 })) };
    this.error.set('');
    this.busy.set(true);
    this.repository.create(this.session.businessId(), { ...purchase, clientRequestId: this.requestKey.for(purchase) }).subscribe({
      // La lista se vuelve a pedir al servidor: la compra solo aparece si de verdad se guardó.
      next: () => this.finish(),
      error: error => { this.busy.set(false); this.error.set(describeRetryableError(error, 'No se pudo registrar la compra. Revisa los datos.')); }
    });
  }
}
