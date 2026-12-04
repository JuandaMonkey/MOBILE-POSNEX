import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError } from '../../core/api-error';
import { SaleRepository } from '../../data/sale.repository';
import { Sale } from '../../models/sale.model';
import { SessionService } from '../../services/session.service';

const METHODS: Record<string, string> = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia' };

@Injectable()
export class SalesViewModel {
  private readonly repository = inject(SaleRepository);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly sales = signal<Sale[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  load(): void {
    this.loading.set(this.sales().length === 0);
    this.error.set('');
    this.repository.list(this.session.businessId()).subscribe({
      next: items => { this.sales.set(items); this.loading.set(false); },
      error: error => { this.error.set(describeError(error, 'No pudimos cargar las ventas.')); this.loading.set(false); }
    });
  }

  create(): void { this.router.navigateByUrl('/sales/new'); }
  payment(sale: Sale): string { return sale.payments.map(payment => METHODS[payment.method] ?? payment.method).join(' y '); }
}
