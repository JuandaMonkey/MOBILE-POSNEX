import { computed, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { describeError, errorStatus } from '../../core/api-error';
import { CustomerOrderRepository } from '../../data/customer-order.repository';
import { addressLine, mapUrl, CustomerOrder, DELIVERY_STAGE_LABELS, isTransfer, OrderAction, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../../models/customer-order.model';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import { SessionService } from '../../services/session.service';

const MESSAGES: Record<OrderAction, string> = {
  accept: 'Pedido aceptado. Se descontaron las existencias.',
  complete: 'Pedido entregado. Se registró el pago.',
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
  readonly transfer = computed(() => { const order = this.order(); return !!order && isTransfer(order); });
  readonly pickup = computed(() => this.order()?.fulfillment === 'pickup');
  readonly paymentLabel = computed(() => { const payment = this.order()?.payment; return payment ? PAYMENT_STATUS_LABELS[payment.status] : ''; });
  /** No se entrega un pedido por transferencia hasta confirmar que llegó el dinero. */
  readonly canComplete = computed(() => !this.transfer() || this.order()?.payment?.status === 'confirmed');
  readonly completeLabel = computed(() => this.pickup()
    ? (this.transfer() ? 'Ya lo recogió' : 'Lo recogió y pagó')
    : (this.transfer() ? 'Entregado' : 'Entregado y cobrado'));
  readonly receipt = signal<{ url: string; pdf: boolean } | null>(null);
  readonly receiptBusy = signal(false);
  readonly rejecting = signal(false);
  readonly reason = signal('');
  readonly mapUrl = computed(() => { const address = this.order()?.address; return address ? mapUrl(address) : ''; });

  load(): void {
    this.loadError.set('');
    this.repository.get(this.session.businessId(), this.id).subscribe({
      next: order => { this.loaded.set(order); this.store.replace(order); },
      error: error => this.loadError.set(describeError(error, 'No pudimos cargar el pedido.'))
    });
  }

  toggleReceipt(): void {
    const current = this.receipt();
    if (current) { URL.revokeObjectURL(current.url); this.receipt.set(null); return; }
    this.receiptBusy.set(true);
    this.repository.receipt(this.session.businessId(), this.id).subscribe({
      next: blob => { this.receiptBusy.set(false); this.receipt.set({ url: URL.createObjectURL(blob), pdf: blob.type === 'application/pdf' }); },
      error: error => { this.receiptBusy.set(false); this.error.set(describeError(error, 'No se pudo abrir el comprobante.')); }
    });
  }

  confirmPayment(): void {
    this.review(this.repository.confirmPayment(this.session.businessId(), this.id), 'Transferencia confirmada. Ya puedes entregar el pedido.');
  }

  rejectPayment(): void {
    const reason = this.reason().trim();
    if (reason.length < 3) { this.error.set('Escribe por qué rechazas el comprobante; el cliente lo verá.'); return; }
    this.review(this.repository.rejectPayment(this.session.businessId(), this.id, reason), 'Comprobante rechazado. El cliente puede subir otro.');
  }

  private review(request: ReturnType<CustomerOrderRepository['confirmPayment']>, message: string): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    request.subscribe({
      next: order => {
        this.busy.set(false); this.loaded.set(order); this.store.replace(order); this.message.set(message);
        this.rejecting.set(false); this.reason.set('');
        const receipt = this.receipt(); if (receipt) { URL.revokeObjectURL(receipt.url); this.receipt.set(null); }
      },
      error: error => { this.busy.set(false); this.error.set(describeError(error, 'No se pudo revisar el pago.')); this.load(); }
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
