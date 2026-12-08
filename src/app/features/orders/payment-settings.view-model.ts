import { inject, Injectable, signal } from '@angular/core';
import { describeError } from '../../core/api-error';
import { CustomerOrderRepository } from '../../data/customer-order.repository';
import { isValidClabe } from '../../models/customer-order.model';
import { SessionService } from '../../services/session.service';

/** Cómo te pagan y cómo entregas los pedidos del link: transferencia a tu cuenta y pasar a recoger. */
@Injectable()
export class PaymentSettingsViewModel {
  private readonly repository = inject(CustomerOrderRepository);
  private readonly session = inject(SessionService);

  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly acceptsTransfers = signal(false);
  readonly clabe = signal('');
  readonly bank = signal('');
  readonly holder = signal('');
  readonly acceptsPickup = signal(false);
  readonly pickupAddress = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly saved = signal('');

  load(): void {
    this.loadError.set('');
    this.repository.paymentSettings(this.session.businessId()).subscribe({
      next: settings => {
        this.acceptsTransfers.set(settings.acceptsTransfers);
        this.clabe.set(settings.transferAccount?.clabe ?? '');
        this.bank.set(settings.transferAccount?.bank ?? '');
        this.holder.set(settings.transferAccount?.holder ?? '');
        this.acceptsPickup.set(!!settings.acceptsPickup);
        this.pickupAddress.set(settings.pickupAddress ?? '');
        this.loading.set(false);
      },
      error: error => { this.loadError.set(describeError(error, 'No se pudieron cargar tus cobros.')); this.loading.set(false); }
    });
  }

  save(): void {
    if (this.busy()) return;
    const clabe = this.clabe().replace(/\s/g, '');
    const bank = this.bank().trim();
    const holder = this.holder().trim();
    const pickupAddress = this.pickupAddress().trim();
    if (this.acceptsTransfers()) {
      if (!isValidClabe(clabe)) { this.error.set('La CLABE debe tener 18 dígitos y ser válida. Revísala en tu banca.'); return; }
      if (!bank || !holder) { this.error.set('Escribe el banco y el nombre del titular de la cuenta.'); return; }
    }
    if (this.acceptsPickup() && !pickupAddress) { this.error.set('Escribe la dirección donde pasan a recoger.'); return; }
    this.busy.set(true);
    this.error.set('');
    this.saved.set('');
    this.repository.savePaymentSettings(this.session.businessId(), {
      acceptsTransfers: this.acceptsTransfers(), clabe, bank, holder, acceptsPickup: this.acceptsPickup(), pickupAddress: pickupAddress || null
    }).subscribe({
      next: () => { this.busy.set(false); this.saved.set('Guardado. Tus clientes ya lo ven en tu link.'); },
      error: error => { this.busy.set(false); this.error.set(describeError(error, 'No se pudo guardar.')); }
    });
  }
}
