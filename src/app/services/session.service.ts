import { computed, inject, Injectable, signal } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';
import { Business } from '../models/business.model';

/** Sesión activa. El token vive solo en memoria: al cerrar la app hay que volver a iniciar sesión. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly navigation = inject(NavController);

  readonly token = signal<string | null>(null);
  readonly business = signal<Business | null>(null);
  readonly isAuthenticated = computed(() => this.token() !== null);

  open(token: string): void {
    this.business.set(null);
    this.token.set(token);
    void this.navigation.navigateRoot('/businesses', { replaceUrl: true });
  }

  /** Vuelve al inicio de sesión como raíz: las pantallas anteriores y sus datos se destruyen. */
  close(): void {
    this.token.set(null);
    this.business.set(null);
    void this.navigation.navigateRoot('/login', { replaceUrl: true });
  }

  /** Negocio abierto. Las rutas que lo usan están protegidas por `requireBusiness`. */
  businessId(): string {
    const business = this.business();
    if (!business) throw new Error('No hay un negocio abierto.');
    return business.id;
  }
}
