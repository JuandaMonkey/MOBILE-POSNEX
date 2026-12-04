import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { BusinessRepository } from '../data/business.repository';
import { PushRepository } from '../data/push.repository';
import { OrderReference } from '../models/customer-order.model';
import { CustomerOrdersService } from './customer-orders.service';
import { NavigationService } from './navigation.service';
import { NotificationsService } from './notifications.service';
import { SessionService } from './session.service';

/** Une la sesión con los avisos: registra el teléfono, avisa de pedidos nuevos y abre el que se toca. */
@Injectable({ providedIn: 'root' })
export class OrderAlertsService {
  private readonly notifications = inject(NotificationsService);
  private readonly session = inject(SessionService);
  private readonly orders = inject(CustomerOrdersService);
  private readonly push = inject(PushRepository);
  private readonly businesses = inject(BusinessRepository);
  private readonly navigation = inject(NavigationService);
  /** `true` si la API ya puede enviar avisos a este teléfono, también con la app cerrada. */
  private readonly registered = signal(false);

  constructor() {
    this.notifications.received.subscribe(() => this.orders.refresh());
    // Sin Firebase la app avisa por su cuenta, pero solo mientras está abierta.
    this.orders.arrivals.subscribe(({ businessId, order }) => {
      if (!this.registered()) void this.notifications.show('Nuevo pedido', 'Toca para revisarlo.', { businessId, orderId: order.id });
    });
    effect(() => { if (this.session.isAuthenticated() && this.notifications.state() === 'granted') void this.notifications.register(); });
    effect(() => {
      const token = this.notifications.deviceToken();
      const authenticated = this.session.token() !== null;
      untracked(() => {
        this.registered.set(false);
        if (token && authenticated) this.push.register(token).subscribe({ next: () => this.registered.set(true), error: () => undefined });
      });
    });
    // Si se toca un aviso sin sesión, el pedido se abre después de iniciarla.
    effect(() => {
      const order = this.notifications.tapped();
      if (order && this.session.isAuthenticated()) untracked(() => this.open(order));
    });
  }

  /** Al cerrar sesión este teléfono deja de recibir avisos. Debe llamarse antes de descartar el token. */
  disable(): void {
    const token = this.notifications.deviceToken();
    if (token) this.push.unregister(token).subscribe({ error: () => undefined });
  }

  private open(order: OrderReference): void {
    this.notifications.tapped.set(null);
    if (this.session.business()?.id === order.businessId) { void this.navigation.openOrder(order.orderId); return; }
    this.businesses.list().subscribe({
      next: businesses => {
        // El aviso puede ser de otra cuenta que usó este teléfono.
        const business = businesses.find(item => item.id === order.businessId);
        if (!business) return;
        this.session.business.set(business);
        void this.navigation.openOrder(order.orderId, true);
      },
      error: () => undefined
    });
  }
}
