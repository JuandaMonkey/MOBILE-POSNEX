import { computed, Directive, inject, signal } from '@angular/core';
import { describeError } from '../../core/api-error';
import { MAX_QUANTITY, parseQuantity } from '../../core/numbers';
import { ProductRepository } from '../../data/product.repository';
import { matchesProduct, Product } from '../../models/product.model';
import { NavigationService } from '../../services/navigation.service';
import { SessionService } from '../../services/session.service';

export interface OrderLine { product: Product; quantity: number; }

/** Selección de productos y cantidades que comparten una compra y una venta nuevas. */
@Directive()
export abstract class OrderDraftViewModel {
  private readonly products = inject(ProductRepository);
  private readonly navigation = inject(NavigationService);
  protected readonly session = inject(SessionService);
  private saved = false;

  private readonly available = signal<Product[]>([]);
  private readonly quantities = signal<ReadonlyMap<string, number>>(new Map());
  readonly query = signal('');
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly reviewing = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');

  readonly filtered = computed(() => this.available().filter(product => matchesProduct(product, this.query())));
  readonly lines = computed<OrderLine[]>(() => this.available()
    .map(product => ({ product, quantity: this.quantities().get(product.id) ?? 0 }))
    .filter(line => line.quantity > 0));
  readonly units = computed(() => this.lines().reduce((total, line) => total + line.quantity, 0));
  abstract readonly total: () => number;

  /** Qué productos se pueden elegir. */
  protected abstract accepts(product: Product): boolean;
  /** Importe que se muestra junto al producto. */
  abstract amount(product: Product): number;
  /** Cantidad máxima que se puede elegir. */
  abstract limit(product: Product): number;

  load(): void {
    this.loading.set(this.available().length === 0);
    this.loadError.set('');
    this.products.list(this.session.businessId()).subscribe({
      next: items => { this.available.set(items.filter(product => this.accepts(product))); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No pudimos cargar los productos.')); this.loading.set(false); }
    });
  }

  search(text: string): void { this.query.set(text); }

  /** Un código leído agrega una unidad si coincide con un producto; si no, se busca. */
  addByCode(code: string): void {
    const product = this.available().find(item => item.barcode === code || item.sku === code);
    this.query.set(code);
    if (product) this.change(product, 1);
  }

  quantity(product: Product): number { return this.quantities().get(product.id) ?? 0; }
  change(product: Product, delta: number): void { this.setQuantity(product, this.quantity(product) + delta); }

  /** Devuelve la cantidad aceptada para que el campo muestre siempre el valor real. */
  type(product: Product, text: string): number {
    this.setQuantity(product, parseQuantity(text) ?? this.quantity(product));
    return this.quantity(product);
  }

  canAdd(product: Product): boolean { return this.quantity(product) < this.limit(product); }
  review(): void { if (this.lines().length) { this.error.set(''); this.reviewing.set(true); } }

  /** La revisión terminó de cerrarse. Se regresa hasta entonces para no dejar la ventana abierta sobre la lista. */
  reviewClosed(): void {
    this.reviewing.set(false);
    if (this.saved) void this.navigation.back();
  }

  /** El servidor confirmó que guardó. */
  protected finish(): void {
    this.saved = true;
    this.busy.set(false);
    this.reviewing.set(false);
  }

  private setQuantity(product: Product, value: number): void {
    const quantity = Math.max(0, Math.min(value, this.limit(product), MAX_QUANTITY));
    this.quantities.update(current => {
      const next = new Map(current);
      if (quantity) next.set(product.id, quantity); else next.delete(product.id);
      return next;
    });
  }
}
