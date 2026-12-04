import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError } from '../../core/api-error';
import { PurchaseRepository } from '../../data/purchase.repository';
import { Purchase } from '../../models/purchase.model';
import { SessionService } from '../../services/session.service';

@Injectable()
export class PurchasesViewModel {
  private readonly repository = inject(PurchaseRepository);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly purchases = signal<Purchase[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  load(): void {
    this.loading.set(this.purchases().length === 0);
    this.error.set('');
    this.repository.list(this.session.businessId()).subscribe({
      next: items => { this.purchases.set(items); this.loading.set(false); },
      error: error => { this.error.set(describeError(error, 'No pudimos cargar las compras.')); this.loading.set(false); }
    });
  }

  create(): void { this.router.navigateByUrl('/purchases/new'); }
  open(purchase: Purchase): void { this.router.navigate(['/purchases', purchase.id]); }
}
