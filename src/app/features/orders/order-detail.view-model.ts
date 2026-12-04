import { computed, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { describeError, errorStatus } from '../../core/api-error';
import { CustomerOrderRepository } from '../../data/customer-order.repository';
import { addressLine, CustomerOrder, DELIVERY_STAGE_LABELS, OrderAction, ORDER_STATUS_LABELS } from '../../models/customer-order.model';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import { SessionService } from '../../services/session.service';

const MESSAGES: Record<OrderAction, string> = {
  accept: 'Pedido aceptado. Se descontaron las existencias.',
  complete: 'Pedido entregado. Se registró el pago en efectivo.',
  cancel: 'Pedido cancelado.'
};

@Injectable()
export class OrderDetailViewModel {
  private readonly repository = inject(CustomerOrderRepository);
  private readonly store = inject(CustomerOrdersService);
  private readonly session = inject(SessionService);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly loaded = signal<CustomerOrder | null>(null);

  /** La lista se actualiza sola; lo cargado aquí solo cubre un pedido que aún no está en ella. */
  readonly order = computed(() => this.store.orders()?.find(order => order.id === this.id) ?? this.loaded());
  readonly loading = computed(() => !this.order() && !this.loadError());
  readonly loadError = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  readonly status = computed(() => { const order = this.order(); return order ? ORDER_STATUS_LABELS[order.status] : ''; });
  readonly address = computed(() => { const address = this.order()?.address; return address ? addressLine(address) : ''; });
  readonly delivery = computed(() => { const delivery = this.order()?.simulatedDelivery; return delivery ? DELIVERY_STAGE_LABELS[delivery.stage] : ''; });
  readonly mapUrl = computed(() => {
    const address = this.order()?.address;
    if (address?.latitude == null || address.longitude == null) return '';
    return `https://www.openstreetmap.org/?mlat=${address.latitude}&mlon=${address.longitude}#map=17/${address.latitude}/${address.longitude}`;
  });

  load(): void {
    this.loadError.set('');
    this.repository.get(this.session.businessId(), this.id).subscribe({
      next: order => { this.loaded.set(order); this.store.replace(order); },
      error: error => this.loadError.set(describeError(error, 'No pudimos cargar el pedido.'))
    });
  }

  change(action: OrderAction): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    this.repository.change(this.session.businessId(), this.id, action).subscribe({
      next: order => { this.busy.set(false); this.loaded.set(order); this.store.replace(order); this.message.set(MESSAGES[action]); },
      error: error => {
        this.busy.set(false);
        this.error.set(describeError(error, 'No se pudo actualizar el pedido.'));
        // El pedido pudo cambiar desde la web: se muestra su estado actual.
        if (errorStatus(error) === 400) this.load();
      }
    });
  }
}
