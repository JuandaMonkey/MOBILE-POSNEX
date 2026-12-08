import { computed, inject, Injectable } from '@angular/core';
import { CustomerOrdersService } from '../../services/customer-orders.service';
import { SessionService } from '../../services/session.service';

@Injectable()
export class TabsViewModel {
  private readonly session = inject(SessionService);
  readonly restaurant = computed(() => this.session.business()?.type === 'Restaurant');
  readonly pendingOrders = inject(CustomerOrdersService).pending;
}
