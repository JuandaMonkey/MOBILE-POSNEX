import { inject, Injectable } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';

/** Regresa a la pantalla anterior igual que el botón Atrás del teléfono, que no sigue el historial del navegador. */
@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly navigation = inject(NavController);

  async back(): Promise<void> {
    if (!await this.navigation.pop()) await this.navigation.navigateBack('/businesses');
  }

  /** `restart` descarta las pantallas abiertas, porque eran de otro negocio. */
  async openOrder(id: string, restart = false): Promise<void> {
    if (restart) await this.navigation.navigateRoot('/business/orders');
    await this.navigation.navigateForward(['/orders', id]);
  }
}
