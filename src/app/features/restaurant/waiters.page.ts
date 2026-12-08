import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonInput, IonModal, IonSpinner, IonTitle, IonToggle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, closeOutline, createOutline, desktopOutline, keyOutline, lockClosedOutline, peopleOutline, trashOutline, walletOutline } from 'ionicons/icons';
import { Waiter } from '../../models/restaurant.model';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { WaitersViewModel } from './waiters.view-model';

@Component({
  imports: [FormsModule, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonInput, IonModal, IonSpinner, IonTitle, IonToggle, IonToolbar, LoadStateComponent],
  providers: [WaitersViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Meseros</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      @if (vm.error()) { <p class="notice" role="alert">{{ vm.error() }}</p> }
      <section class="card policy" aria-labelledby="policy-title">
        <h2 id="policy-title">¿Quién cobra la cuenta?</h2>
        <p class="muted">Elige si el mesero puede cobrar en la mesa o si todas las cuentas se pagan en caja.</p>
        <div class="choice-list" role="radiogroup" aria-labelledby="policy-title">
          <button type="button" class="choice" role="radio" [attr.aria-checked]="vm.waitersCanCharge() === false" [disabled]="vm.waitersCanCharge() === null || vm.savingPolicy()" (click)="vm.setPolicy(false)">
            <ion-icon name="desktop-outline" /><span><strong>En caja</strong><small>Solo el encargado cobra.</small></span></button>
          <button type="button" class="choice" role="radio" [attr.aria-checked]="vm.waitersCanCharge() === true" [disabled]="vm.waitersCanCharge() === null || vm.savingPolicy()" (click)="vm.setPolicy(true)">
            <ion-icon name="wallet-outline" /><span><strong>El mesero en la mesa</strong><small>Cobra en efectivo o transferencia desde su teléfono.</small></span></button>
        </div>
        @if (vm.policyNotice()) { <p class="ok" role="status">{{ vm.policyNotice() }}</p> }
      </section>
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        @for (waiter of vm.waiters(); track waiter.id) {
          <article class="card waiter">
            <div class="head">
              <span class="avatar">{{ vm.initials(waiter.name) }}</span>
              <div class="who"><strong>{{ waiter.name }}</strong><small>{{ waiter.phone || 'Sin teléfono' }}</small></div>
              <ion-button fill="clear" aria-label="Editar mesero" (click)="vm.edit(waiter)"><ion-icon slot="icon-only" name="create-outline" /></ion-button>
            </div>
            @if (waiter.username) { <p class="access"><ion-icon name="key-outline" /> Entra como <strong>{{ waiter.username }}</strong></p> }
            @else { <p class="access none"><ion-icon name="lock-closed-outline" /> Sin acceso a comandas. <button type="button" (click)="vm.edit(waiter)">Darle usuario</button></p> }
            <div class="foot">
              <ion-badge [color]="waiter.isActive ? 'success' : 'warning'">{{ waiter.isActive ? 'En turno' : 'Fuera de turno' }}</ion-badge>
              <ion-toggle [checked]="waiter.isActive" (ionChange)="vm.toggle(waiter)" [attr.aria-label]="'En turno ' + waiter.name" />
              <ion-button fill="clear" color="danger" aria-label="Eliminar mesero" (click)="remove(waiter)"><ion-icon slot="icon-only" name="trash-outline" /></ion-button>
            </div>
          </article>
        } @empty { <div class="state"><ion-icon name="people-outline" /><h2>Sin meseros</h2><p>Toca + para dar de alta al primero con usuario y contraseña.</p></div> }
      </app-load-state>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Agregar mesero" (click)="vm.add()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>

      <ion-modal [isOpen]="!!vm.form()" (didDismiss)="vm.closeForm()">
        <ng-template>
          <ion-header><ion-toolbar>
            <ion-title>{{ vm.form()?.id ? 'Editar mesero' : 'Agregar mesero' }}</ion-title>
            <ion-buttons slot="end"><ion-button aria-label="Cerrar" (click)="vm.closeForm()"><ion-icon slot="icon-only" name="close-outline" /></ion-button></ion-buttons>
          </ion-toolbar></ion-header>
          <ion-content class="ion-padding">
            @if (vm.form(); as form) {
              <form class="form" (ngSubmit)="vm.save()">
                <ion-input name="name" label="Nombre completo" labelPlacement="floating" fill="outline" [ngModel]="form.name" (ngModelChange)="vm.patch({ name: $event ?? '' })" />
                <ion-input name="phone" type="tel" label="Teléfono (opcional)" labelPlacement="floating" fill="outline" [ngModel]="form.phone" (ngModelChange)="vm.patch({ phone: $event ?? '' })" />
                <fieldset>
                  <legend><ion-icon name="key-outline" /> Acceso para tomar comandas</legend>
                  <p class="muted">Con usuario y contraseña entra desde su teléfono en “Soy mesero” y solo ve sus comandas.</p>
                  <ion-input name="username" label="Usuario" labelPlacement="floating" fill="outline" autocapitalize="off" [spellcheck]="false" maxlength="30" placeholder="luis.mesero" [ngModel]="form.username" (ngModelChange)="vm.patch({ username: $event ?? '' })" />
                  <ion-input name="password" type="password" [label]="form.hadAccount ? 'Nueva contraseña (opcional)' : 'Contraseña'" labelPlacement="floating" fill="outline" autocomplete="new-password" [ngModel]="form.password" (ngModelChange)="vm.patch({ password: $event ?? '' })" />
                  <small class="muted">{{ vm.passwordHint }}</small>
                </fieldset>
                @if (form.id) {
                  <div class="row"><span>En turno</span><ion-toggle [checked]="form.isActive" (ionChange)="vm.patch({ isActive: $event.detail.checked })" aria-label="En turno" /></div>
                }
                @if (vm.formError()) { <p class="error" role="alert">{{ vm.formError() }}</p> }
                <ion-button type="submit" expand="block" [disabled]="vm.saving()">
                  @if (vm.saving()) { <ion-spinner name="crescent" /> } @else { Guardar mesero }
                </ion-button>
              </form>
            }
          </ion-content>
        </ng-template>
      </ion-modal>
    </ion-content>`,
  styles: `
    .policy h2 { margin: 0 0 4px; font: 600 19px var(--posnex-display); }
    .policy > p { margin: 0 0 12px; font-size: 13px; }
    .policy .ok { margin: 10px 0 0; color: #2f6b4a; font-weight: 600; font-size: 13px; }
    .waiter .head { display: flex; align-items: center; gap: 12px; }
    .avatar { flex: none; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: #f1eee8; color: #45433d; font-weight: 700; }
    .who { flex: 1; min-width: 0; display: grid; }
    .who strong { font-size: 16px; } .who small { color: var(--posnex-muted); }
    .access { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 10px 0 0; color: #4c8b63; font-size: 13px; }
    .access.none { color: var(--posnex-muted); }
    .access button { padding: 0; border: 0; background: none; color: #25241f; font: 600 13px var(--ion-font-family); text-decoration: underline; }
    .foot { display: flex; align-items: center; gap: 10px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--posnex-line); }
    .foot ion-badge { margin-right: auto; }
    fieldset { display: grid; gap: 12px; margin: 0; padding: 12px 14px 14px; border: 1px solid var(--posnex-line); border-radius: 10px; background: #fbfaf7; }
    legend { display: flex; align-items: center; gap: 6px; padding: 0 6px; font-weight: 700; }
    fieldset p { margin: 0; font-size: 13px; }
    .row { justify-content: space-between; }`
})
export class WaitersPage {
  readonly vm = inject(WaitersViewModel);
  private readonly confirm = inject(ConfirmDialog);

  constructor() { addIcons({ addOutline, closeOutline, createOutline, desktopOutline, keyOutline, lockClosedOutline, peopleOutline, trashOutline, walletOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }

  async remove(waiter: Waiter): Promise<void> {
    if (await this.confirm.ask('Eliminar mesero', `¿Eliminar a ${waiter.name} del equipo? Ya no podrá entrar con su usuario.`, 'Eliminar')) this.vm.remove(waiter);
  }
}
