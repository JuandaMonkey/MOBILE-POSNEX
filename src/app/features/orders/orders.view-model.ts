import { computed, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CustomerOrder, isActiveOrder, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../../models/customer-order.model';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import { NotificationsService } from '../../services/notifications.service';

@Injectable()
export class OrdersViewModel {
  private readonly store = inject(CustomerOrdersService);
  private readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);

  readonly loading = computed(() => !this.store.orders() && !this.store.error());
  /** Un fallo al actualizar no oculta los pedidos que ya se ven. */
  readonly loadError = computed(() => this.store.orders() ? '' : this.store.error());
  readonly refreshError = computed(() => this.store.orders() ? this.store.error() : '');
  readonly active = computed(() => this.store.orders()?.filter(isActiveOrder) ?? []);
  readonly closed = computed(() => this.store.orders()?.filter(order => !isActiveOrder(order)) ?? []);
  readonly canEnableAlerts = computed(() => ['prompt', 'denied'].includes(this.notifications.state()));

  load(): void {
    this.store.refresh();
    void this.notifications.refresh();
  }

  async enableAlerts(): Promise<void> {
    // Si ya se negó, Android no vuelve a preguntar: solo se puede cambiar en los ajustes.
    if (this.notifications.state() === 'denied') await this.notifications.openSettings();
    else await this.notifications.request();
  }

  open(order: CustomerOrder): void { this.router.navigate(['/orders', order.id]); }
  showLink(): void { this.router.navigateByUrl('/order-link'); }
  showSettings(): void { this.router.navigateByUrl('/payment-settings'); }
  payment(order: CustomerOrder): string { return order.payment ? PAYMENT_STATUS_LABELS[order.payment.status] : ''; }
  status(order: CustomerOrder): string { return ORDER_STATUS_LABELS[order.status]; }
}
