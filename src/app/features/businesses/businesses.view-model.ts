import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError } from '../../core/api-error';
import { BusinessRepository } from '../../data/business.repository';
import { Business } from '../../models/business.model';
import { SessionService } from '../../services/session.service';

@Injectable()
export class BusinessesViewModel {
  private readonly repository = inject(BusinessRepository);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly businesses = signal<Business[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.repository.list().subscribe({
      next: items => { this.businesses.set(items); this.loading.set(false); },
      error: error => { this.error.set(describeError(error, 'No pudimos cargar tus negocios.')); this.loading.set(false); }
    });
  }

  open(business: Business): void { this.session.business.set(business); this.router.navigateByUrl('/products'); }
  create(): void { this.router.navigateByUrl('/businesses/new'); }
  showPermissions(): void { this.router.navigateByUrl('/permissions'); }
  logout(): void { this.session.close(); this.router.navigateByUrl('/login', { replaceUrl: true }); }
}
