import { inject, Injectable, signal } from '@angular/core';
import { describeError } from '../../core/api-error';
import { RestaurantRepository } from '../../data/restaurant.repository';
import { PASSWORD_HINT, passwordProblem } from '../../models/auth.model';
import { USERNAME_PATTERN, Waiter } from '../../models/restaurant.model';
import { SessionService } from '../../services/session.service';

interface WaiterForm { id: string; name: string; phone: string; username: string; password: string; isActive: boolean; hadAccount: boolean; }

/** Equipo del salón: alta con usuario y contraseña, turnos y quién cobra la cuenta. */
@Injectable()
export class WaitersViewModel {
  private readonly repository = inject(RestaurantRepository);
  private readonly session = inject(SessionService);

  readonly passwordHint = PASSWORD_HINT;
  readonly waiters = signal<Waiter[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly error = signal('');
  readonly waitersCanCharge = signal<boolean | null>(null);
  readonly savingPolicy = signal(false);
  readonly policyNotice = signal('');
  readonly form = signal<WaiterForm | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);

  load(): void {
    const businessId = this.session.businessId();
    this.loadError.set('');
    this.repository.waiters(businessId).subscribe({
      next: waiters => { this.waiters.set(waiters); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No se pudieron cargar los meseros.')); this.loading.set(false); }
    });
    this.repository.settings(businessId).subscribe({
      next: settings => this.waitersCanCharge.set(settings.waitersCanCharge),
      error: () => this.waitersCanCharge.set(null)
    });
  }

  setPolicy(allowed: boolean): void {
    if (this.savingPolicy() || this.waitersCanCharge() === allowed) return;
    const before = this.waitersCanCharge();
    this.waitersCanCharge.set(allowed);
    this.savingPolicy.set(true);
    this.policyNotice.set('');
    this.repository.saveSettings(this.session.businessId(), { waitersCanCharge: allowed }).subscribe({
      next: settings => {
        this.savingPolicy.set(false);
        this.waitersCanCharge.set(settings.waitersCanCharge);
        this.policyNotice.set(settings.waitersCanCharge ? 'Listo: los meseros ya pueden cobrar en efectivo o transferencia.' : 'Listo: todas las cuentas se cobran en caja.');
      },
      error: error => { this.savingPolicy.set(false); this.waitersCanCharge.set(before); this.error.set(describeError(error, 'No se pudo guardar quién cobra.')); }
    });
  }

  add(): void { this.formError.set(''); this.form.set({ id: '', name: '', phone: '', username: '', password: '', isActive: true, hadAccount: false }); }
  edit(waiter: Waiter): void {
    this.formError.set('');
    this.form.set({ id: waiter.id, name: waiter.name, phone: waiter.phone ?? '', username: waiter.username ?? '', password: '', isActive: waiter.isActive, hadAccount: !!waiter.username });
  }
  closeForm(): void { if (!this.saving()) this.form.set(null); }
  patch(change: Partial<WaiterForm>): void { this.form.update(form => form && { ...form, ...change }); }

  save(): void {
    const form = this.form();
    if (!form || this.saving()) return;
    const name = form.name.trim();
    const username = form.username.trim().toLowerCase();
    if (!name) { this.formError.set('Escribe el nombre del mesero.'); return; }
    if (username && !USERNAME_PATTERN.test(username)) { this.formError.set('El usuario lleva de 3 a 30 letras, números, punto, guion o guion bajo, sin espacios ni acentos.'); return; }
    if (username && !form.hadAccount && !form.password) { this.formError.set('Escribe la contraseña con la que entrará.'); return; }
    if (form.password) {
      const problem = passwordProblem(form.password);
      if (problem) { this.formError.set(problem); return; }
      if (!username) { this.formError.set('Escribe también el usuario.'); return; }
    }
    const data = { name, phone: form.phone.trim() || null, username: username || null, password: form.password || null };
    const businessId = this.session.businessId();
    this.saving.set(true);
    this.formError.set('');
    const request = form.id
      ? this.repository.updateWaiter(businessId, form.id, { ...data, isActive: form.isActive })
      : this.repository.createWaiter(businessId, data);
    request.subscribe({
      next: () => { this.saving.set(false); this.form.set(null); this.load(); },
      error: error => { this.saving.set(false); this.formError.set(describeError(error, 'No se pudo guardar el mesero.')); }
    });
  }

  toggle(waiter: Waiter): void {
    this.error.set('');
    this.repository.updateWaiter(this.session.businessId(), waiter.id,
      { name: waiter.name, phone: waiter.phone, isActive: !waiter.isActive, username: waiter.username ?? null, password: null }).subscribe({
      next: () => this.load(),
      error: error => this.error.set(describeError(error, 'No se pudo actualizar el turno.'))
    });
  }

  remove(waiter: Waiter): void {
    this.error.set('');
    this.repository.deleteWaiter(this.session.businessId(), waiter.id).subscribe({
      next: () => this.load(),
      error: error => this.error.set(describeError(error, 'No se pudo quitar al mesero.'))
    });
  }

  initials(name: string): string { return name.split(' ').map(part => part[0] ?? '').slice(0, 2).join('').toUpperCase(); }
}
