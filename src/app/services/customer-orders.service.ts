import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { Subject } from 'rxjs';
import { describeError } from '../core/api-error';
import { CustomerOrderRepository } from '../data/customer-order.repository';
import { CustomerOrder } from '../models/customer-order.model';
import { SessionService } from './session.service';

const REFRESH_MS = 15_000;

/** Pedidos del negocio abierto. Se vuelven a consultar mientras la app está en pantalla. */
@Injectable({ providedIn: 'root' })
export class CustomerOrdersService {
  private readonly repository = inject(CustomerOrderRepository);
  private readonly session = inject(SessionService);
  /** Aumenta con cada cambio local: descarta consultas que salieron antes de él. */
  private version = 0;

  /** Es nulo hasta la primera respuesta. */
  readonly orders = signal<CustomerOrder[] | null>(null);
  readonly error = signal('');
  readonly pending = computed(() => this.orders()?.filter(order => order.status === 'pending').length ?? 0);
  readonly arrivals = new Subject<{ businessId: string; order: CustomerOrder }>();

  constructor() {
    effect(onCleanup => {
      const business = this.session.business();
      untracked(() => {
        this.version++;
        this.orders.set(null);
        if (business) this.refresh();
      });
      if (!business) return;
      const timer = setInterval(() => { if (!document.hidden) this.refresh(); }, REFRESH_MS);
      onCleanup(() => clearInterval(timer));
    });
  }

  refresh(): void {
    const business = this.session.business();
    if (!business) return;
    const version = this.version;
    this.error.set('');
    this.repository.list(business.id).subscribe({
      next: orders => { if (version === this.version) this.receive(business.id, orders); },
      error: error => { if (version === this.version) this.error.set(describeError(error, 'No pudimos cargar los pedidos.')); }
    });
  }

  /** Muestra de inmediato el pedido que devolvió la API después de una acción. */
  replace(updated: CustomerOrder): void {
    this.version++;
    this.orders.update(orders => orders?.map(order => order.id === updated.id ? updated : order) ?? null);
  }

  private receive(businessId: string, orders: CustomerOrder[]): void {
    const known = this.orders();
    this.orders.set(orders);
    if (!known) return;
    const ids = new Set(known.map(order => order.id));
    for (const order of orders) if (order.status === 'pending' && !ids.has(order.id)) this.arrivals.next({ businessId, order });
  }
}
