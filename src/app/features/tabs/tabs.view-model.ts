import { computed, inject, Injectable } from '@angular/core';
import { SessionService } from '../../services/session.service';

@Injectable()
export class TabsViewModel {
  private readonly session = inject(SessionService);
  readonly sells = computed(() => this.session.business()?.type === 'Ecommerce');
}
