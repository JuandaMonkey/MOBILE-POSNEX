import { computed, Injectable, signal } from '@angular/core';
import { Business } from '../models/business.model';

/** Sesión activa. El token vive solo en memoria: al cerrar la app hay que volver a iniciar sesión. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly token = signal<string | null>(null);
  readonly business = signal<Business | null>(null);
  readonly isAuthenticated = computed(() => this.token() !== null);

  open(token: string): void {
    this.business.set(null);
    this.token.set(token);
  }

  close(): void {
    this.token.set(null);
    this.business.set(null);
  }
}
