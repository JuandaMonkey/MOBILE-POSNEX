import { computed, inject, Injectable, signal } from '@angular/core';
import { describeError } from '../../core/api-error';
import { RestaurantRepository } from '../../data/restaurant.repository';
import { Comanda, COMANDA_STATUS_LABELS, ComandaStatus, NEXT_STATUS, OPEN_STATUSES, paidWith, PayMethod, PAY_LABELS } from '../../models/restaurant.model';
import { SessionService } from '../../services/session.service';

export type ComandaFilter = 'open' | 'served' | 'closed';

/** Pedidos del salón: seguir cada comanda, cambiar su estado y cobrarla en caja. */
@Injectable()
export class ComandasViewModel {
  private readonly repository = inject(RestaurantRepository);
  private readonly session = inject(SessionService);

  readonly orders = signal<Comanda[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly error = signal('');
  readonly busy = signal('');
  readonly filter = signal<ComandaFilter>('open');
  readonly statusLabels = COMANDA_STATUS_LABELS;
  readonly payLabels = PAY_LABELS;

  /** Cobro en caja que se está capturando. */
  readonly paying = signal<Comanda | null>(null);
  readonly payMethod = signal<PayMethod>('cash');
  readonly received = signal('');
  readonly reference = signal('');
  readonly payError = signal('');

  readonly open = computed(() => this.orders().filter(order => OPEN_STATUSES.includes(order.status)));
  readonly served = computed(() => this.orders().filter(order => order.status === 'delivered'));
  readonly closed = computed(() => this.orders().filter(order => order.status === 'completed' || order.status === 'cancelled'));
  readonly shown = computed(() => this.filter() === 'open' ? this.open() : this.filter() === 'served' ? this.served() : this.closed());
  readonly changeDue = computed(() => {
    const order = this.paying();
    const received = Number(this.received());
    if (!order || this.payMethod() !== 'cash' || !this.received() || !Number.isFinite(received)) return null;
    return Math.round((received - order.total) * 100) / 100;
  });

  load(): void {
    this.loadError.set('');
    this.repository.orders(this.session.businessId()).subscribe({
      next: orders => { this.orders.set(orders); this.loading.set(false); },
      error: error => { this.loading.set(false); if (!this.orders().length) this.loadError.set(describeError(error, 'No se pudieron cargar las comandas.')); else this.error.set(describeError(error, 'No se pudieron actualizar las comandas.')); }
    });
  }

  next(order: Comanda): ComandaStatus[] { return NEXT_STATUS[order.status] ?? []; }
  short(order: Comanda): string { return order.folio.slice(-4).toUpperCase(); }
  pieces(order: Comanda): number { return order.items.reduce((sum, item) => sum + item.quantity, 0); }
  paidWith(order: Comanda): string { return paidWith(order); }
  actionLabel(status: ComandaStatus): string {
    return ({ preparing: 'A cocina', ready: 'Lista', delivered: 'Servida', cancelled: 'Cancelar' } as Partial<Record<ComandaStatus, string>>)[status] ?? status;
  }

  change(order: Comanda, status: ComandaStatus): void {
    if (this.busy()) return;
    this.busy.set(order.id);
    this.error.set('');
    this.repository.changeStatus(this.session.businessId(), order.id, status).subscribe({
      next: saved => { this.busy.set(''); this.put(saved); },
      error: error => { this.busy.set(''); this.error.set(describeError(error, 'No se pudo cambiar el estado.')); this.load(); }
    });
  }

  startPay(order: Comanda): void {
    this.payMethod.set('cash');
    this.received.set('');
    this.reference.set('');
    this.payError.set('');
    this.paying.set(order);
  }

  closePay(): void { if (!this.busy()) this.paying.set(null); }

  pay(): void {
    const order = this.paying();
    if (!order || this.busy()) return;
    const due = this.changeDue();
    if (due !== null && due < 0) { this.payError.set(`Faltan ${money(-due)} para completar el pago.`); return; }
    this.busy.set(order.id);
    this.payError.set('');
    this.repository.checkout(this.session.businessId(), order.id, this.payMethod(), order.total, this.reference().trim() || null).subscribe({
      next: saved => { this.busy.set(''); this.put(saved); this.paying.set(null); },
      error: error => { this.busy.set(''); this.payError.set(describeError(error, 'No se pudo cobrar la comanda.')); this.load(); }
    });
  }

  private put(order: Comanda): void { this.orders.update(orders => orders.map(item => item.id === order.id ? order : item)); }
}

function money(value: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value); }
