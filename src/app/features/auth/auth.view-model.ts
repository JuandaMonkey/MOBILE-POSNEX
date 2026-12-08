import { computed, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { switchMap } from 'rxjs';
import { describeError, errorCodes, errorDetail, errorStatus } from '../../core/api-error';
import { AuthRepository } from '../../data/auth.repository';
import { WaiterRepository } from '../../data/waiter.repository';
import { USERNAME_PATTERN } from '../../models/restaurant.model';
import { PASSWORD_HINT, passwordProblem } from '../../models/auth.model';
import { SessionService } from '../../services/session.service';

@Injectable()
export class AuthViewModel {
  private readonly auth = inject(AuthRepository);
  private readonly session = inject(SessionService);
  private readonly waiters = inject(WaiterRepository);

  /** "Soy dueño" entra con correo; "Soy mesero" con el usuario que le dio el restaurante. */
  readonly role = signal<'owner' | 'waiter'>(inject(ActivatedRoute).snapshot.queryParamMap.has('mesero') ? 'waiter' : 'owner');
  readonly email = signal('');
  readonly password = signal('');
  readonly registering = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly passwordHint = computed(() => this.registering() ? PASSWORD_HINT : '');
  readonly action = computed(() => this.registering() ? 'Crear cuenta' : 'Iniciar sesión');

  setRole(role: 'owner' | 'waiter'): void {
    if (this.busy()) return;
    this.role.set(role);
    this.registering.set(false);
    this.error.set('');
  }

  toggleMode(): void {
    this.registering.update(value => !value);
    this.error.set('');
  }

  submit(): void {
    if (this.busy()) return;
    if (this.role() === 'waiter') { this.submitWaiter(); return; }
    const credentials = { email: this.email().trim(), password: this.password() };
    if (!/^[^\s@]+@[^\s@]+$/.test(credentials.email)) { this.error.set('Escribe un correo válido.'); return; }
    if (!credentials.password) { this.error.set('Escribe tu contraseña.'); return; }
    // Al iniciar sesión no se revisa: las cuentas anteriores a esta regla siguen siendo válidas.
    const problem = this.registering() ? passwordProblem(credentials.password) : '';
    if (problem) { this.error.set(problem); return; }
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
      },
      error: error => { this.busy.set(false); this.error.set(this.describe(error)); }
    });
  }

  private submitWaiter(): void {
    const username = this.email().trim().toLowerCase();
    if (!USERNAME_PATTERN.test(username)) { this.error.set('Escribe el usuario que te dio el restaurante.'); return; }
    if (!this.password()) { this.error.set('Escribe tu contraseña.'); return; }
    this.error.set('');
    this.busy.set(true);
    this.auth.login({ email: username, password: this.password() }).subscribe({
      next: response => {
        // El token se usa una sola vez para saber si la cuenta es de mesero antes de abrir la sesión.
        this.session.token.set(response.accessToken);
        this.waiters.me().subscribe({
          next: waiter => { this.busy.set(false); this.password.set(''); this.session.openWaiter(response.accessToken, waiter); },
          error: error => {
            this.session.token.set(null);
            this.busy.set(false);
            this.error.set(errorStatus(error) === 403
              ? 'Esta cuenta no es de mesero o está fuera de turno. Pide acceso al encargado.'
              : describeError(error, 'No se pudo abrir tu cuenta de mesero.'));
          }
        });
      },
      error: error => {
        this.busy.set(false);
        this.error.set(errorStatus(error) === 401 ? 'Usuario o contraseña incorrectos.' : describeError(error, 'No se pudo iniciar sesión.'));
      }
    });
  }

  private describe(error: unknown): string {
    if (errorStatus(error) === 401) {
      return errorDetail(error) === 'LockedOut'
        ? 'La cuenta está bloqueada por intentos fallidos. Intenta más tarde.'
        : 'Correo o contraseña incorrectos.';
    }
    const codes = errorCodes(error);
    if (codes.some(code => code.startsWith('Duplicate'))) return 'Ese correo ya tiene una cuenta. Inicia sesión.';
    if (codes.includes('InvalidEmail')) return 'El correo no es válido.';
    if (codes.some(code => code.startsWith('Password'))) return PASSWORD_HINT;
    return describeError(error, this.registering() ? 'No se pudo crear la cuenta.' : 'No se pudo iniciar sesión.');
  }
}
