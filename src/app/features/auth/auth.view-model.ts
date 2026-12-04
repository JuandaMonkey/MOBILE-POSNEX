import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { describeError } from '../../core/api-error';
import { AuthRepository } from '../../data/auth.repository';
import { SessionService } from '../../services/session.service';

@Injectable()
export class AuthViewModel {
  private readonly auth = inject(AuthRepository);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly password = signal('');
  readonly registering = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly action = computed(() => this.registering() ? 'Crear cuenta' : 'Iniciar sesión');

  toggleMode(): void {
    this.registering.update(value => !value);
    this.error.set('');
  }

  submit(): void {
    if (this.busy()) return;
    const credentials = { email: this.email().trim(), password: this.password() };
    if (!/^[^\s@]+@[^\s@]+$/.test(credentials.email)) { this.error.set('Escribe un correo válido.'); return; }
    if (!credentials.password) { this.error.set('Escribe tu contraseña.'); return; }
    this.error.set('');
    this.busy.set(true);
    const login = this.auth.login(credentials);
    const request = this.registering() ? this.auth.register(credentials).pipe(switchMap(() => login)) : login;
    request.subscribe({
      next: response => {
        this.busy.set(false);
        this.password.set('');
        this.registering.set(false);
        this.session.open(response.accessToken);
        this.router.navigateByUrl('/businesses', { replaceUrl: true });
      },
      error: error => { this.busy.set(false); this.error.set(this.describe(error)); }
    });
  }

  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      return error.error?.detail === 'LockedOut'
        ? 'La cuenta está bloqueada por intentos fallidos. Intenta más tarde.'
        : 'Correo o contraseña incorrectos.';
    }
    if (error instanceof HttpErrorResponse && error.status === 400) {
      const codes = Object.keys(error.error?.errors ?? {});
      if (codes.some(code => code.startsWith('Duplicate'))) return 'Ese correo ya tiene una cuenta. Inicia sesión.';
      if (codes.includes('InvalidEmail')) return 'El correo no es válido.';
    }
    return describeError(error, this.registering() ? 'No se pudo crear la cuenta.' : 'No se pudo iniciar sesión.');
  }
}
