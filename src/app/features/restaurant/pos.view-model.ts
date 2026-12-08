import { computed, inject, Injectable, signal } from '@angular/core';
import { describeError, describeRetryableError } from '../../core/api-error';
import { RequestKey } from '../../core/request-key';
import { RestaurantRepository } from '../../data/restaurant.repository';
import { MenuItem, TABLES, Waiter } from '../../models/restaurant.model';
import { SessionService } from '../../services/session.service';

/** Punto de venta del restaurante: el menú en tarjetas, la mesa, el mesero y el envío a cocina. */
@Injectable()
export class PosViewModel {
  private readonly repository = inject(RestaurantRepository);
  private readonly session = inject(SessionService);
  private readonly key = new RequestKey();

  readonly tables = TABLES;
  readonly menu = signal<MenuItem[]>([]);
  readonly waiters = signal<Waiter[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly cart = signal(new Map<string, number>());
  readonly table = signal(TABLES[0]);
  readonly waiterId = signal('');
  readonly note = signal('');
  readonly query = signal('');
  readonly category = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly sent = signal('');

  readonly activeWaiters = computed(() => this.waiters().filter(waiter => waiter.isActive));
  readonly categories = computed(() => [...new Set(this.menu().map(item => item.category))].sort());
  readonly visible = computed(() => {
    const text = this.query().trim().toLocaleLowerCase();
    return this.menu().filter(item => item.available && (!item.trackStock || item.stock > 0 || this.quantity(item) > 0)
      && (!this.category() || item.category === this.category())
      && (!text || `${item.name} ${item.category}`.toLocaleLowerCase().includes(text)));
  });
  readonly lines = computed(() => {
    const byId = new Map(this.menu().map(item => [item.id, item]));
    return [...this.cart()].map(([id, quantity]) => ({ item: byId.get(id)!, quantity })).filter(line => line.item);
  });
  readonly pieces = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly total = computed(() => this.lines().reduce((sum, line) => sum + line.quantity * line.item.price, 0));

  load(): void {
    const businessId = this.session.businessId();
    this.loadError.set('');
    this.repository.menu(businessId).subscribe({
      next: menu => { this.menu.set(menu); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No se pudo cargar el menú.')); this.loading.set(false); }
    });
    this.repository.waiters(businessId).subscribe({
      next: waiters => {
        this.waiters.set(waiters);
        if (!this.activeWaiters().some(waiter => waiter.id === this.waiterId())) this.waiterId.set(this.activeWaiters()[0]?.id ?? '');
      },
      error: () => this.waiters.set([])
    });
  }

  quantity(item: MenuItem): number { return this.cart().get(item.id) ?? 0; }
  max(item: MenuItem): number { return Math.min(99, item.trackStock ? item.stock : 99); }

  change(item: MenuItem, amount: number): void {
    this.sent.set('');
    const next = Math.max(0, Math.min(this.max(item), this.quantity(item) + amount));
    this.cart.update(cart => { const copy = new Map(cart); if (next) copy.set(item.id, next); else copy.delete(item.id); return copy; });
  }

  clear(): void { this.cart.set(new Map()); this.note.set(''); this.error.set(''); }

  send(): void {
    if (this.busy()) return;
    if (!this.pieces()) { this.error.set('Agrega al menos un platillo.'); return; }
    if (!this.waiterId()) { this.error.set('Elige el mesero de la mesa.'); return; }
    const order = {
      tableName: this.table(), waiterId: this.waiterId(), kitchenNote: this.note().trim() || null, discount: 0,
      items: this.lines().map(line => ({ productId: line.item.id, quantity: line.quantity }))
    };
    this.busy.set(true);
    this.error.set('');
    this.repository.createOrder(this.session.businessId(), { ...order, clientRequestId: this.key.for(order) }).subscribe({
      next: saved => {
        this.key.reset();
        this.busy.set(false);
        this.sent.set(`Comanda de ${saved.tableName} enviada a cocina por ${new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(saved.total)}.`);
        this.clear();
        this.load();
      },
      error: error => { this.busy.set(false); this.error.set(describeRetryableError(error, 'No se pudo enviar la comanda.')); }
    });
  }
}
