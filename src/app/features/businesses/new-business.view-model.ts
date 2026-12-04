import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describeError, isConnectionError } from '../../core/api-error';
import { BusinessRepository } from '../../data/business.repository';
import { BusinessType } from '../../models/business.model';

@Injectable()
export class NewBusinessViewModel {
  private readonly repository = inject(BusinessRepository);
  private readonly router = inject(Router);

  readonly name = signal('');
  readonly type = signal<BusinessType>('Ecommerce');
  readonly busy = signal(false);
  readonly error = signal('');

  save(): void {
    if (this.busy()) return;
    const name = this.name().trim();
    if (name.length < 2 || name.length > 120) { this.error.set('El nombre debe tener entre 2 y 120 caracteres.'); return; }
    this.error.set('');
    this.busy.set(true);
    this.repository.create({ name, type: this.type(), primaryColor: '#304D3D', secondaryColor: '#E6C98B' }).subscribe({
      // La lista se vuelve a pedir al servidor: el negocio solo aparece si de verdad se guardó.
      next: () => { this.busy.set(false); this.router.navigateByUrl('/businesses', { replaceUrl: true }); },
      error: error => {
        this.busy.set(false);
        this.error.set(isConnectionError(error)
          ? 'No hubo respuesta de POSNEX. Revisa tu conexión y mira en Mis negocios si se guardó antes de repetirlo.'
          : describeError(error, 'No se pudo guardar el negocio. Revisa los datos.'));
      }
    });
  }
}
