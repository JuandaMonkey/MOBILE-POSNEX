import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError } from '../../core/api-error';
import { BusinessRepository } from '../../data/business.repository';
import { Business } from '../../models/business.model';
import { OrderAlertsService } from '../../services/order-alerts.service';
import { SessionService } from '../../services/session.service';

@Injectable()
export class BusinessesViewModel {
  private readonly repository = inject(BusinessRepository);
  private readonly session = inject(SessionService);
  private readonly alerts = inject(OrderAlertsService);
  private readonly router = inject(Router);

  readonly businesses = signal<Business[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly greeting = signal(greetingFor(new Date().getHours()));
  readonly summary = computed(() => {
    const total = this.businesses().length;
    return total === 1 ? '1 negocio en tu cuenta' : `${total} negocios en tu cuenta`;
  });

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.repository.list().subscribe({
      next: items => { this.businesses.set(items); this.loading.set(false); },
      error: error => { this.error.set(describeError(error, 'No pudimos cargar tus negocios.')); this.loading.set(false); }
    });
  }

  open(business: Business): void {
    this.session.business.set(business);
    // El restaurante abre en su punto de venta, como en la web.
    this.router.navigateByUrl(business.type === 'Restaurant' ? '/business/pos' : '/business/inventory');
  }
  create(): void { this.router.navigateByUrl('/businesses/new'); }
  showPermissions(): void { this.router.navigateByUrl('/permissions'); }
  logout(): void { this.alerts.disable(); this.session.close(); }
}

function greetingFor(hour: number): string {
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}
