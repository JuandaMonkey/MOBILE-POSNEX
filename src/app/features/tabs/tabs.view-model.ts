import { computed, inject, Injectable } from '@angular/core';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import { SessionService } from '../../services/session.service';

@Injectable()
export class TabsViewModel {
  private readonly session = inject(SessionService);
  readonly sells = computed(() => this.session.business()?.type === 'Ecommerce');
  readonly pendingOrders = inject(CustomerOrdersService).pending;
}
