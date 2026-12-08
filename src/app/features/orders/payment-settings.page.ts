import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonSpinner, IonTitle, IonToggle, IonToolbar } from '@ionic/angular/standalone';
import { LoadStateComponent } from '../shared/load-state.component';
import { PaymentSettingsViewModel } from './payment-settings.view-model';

@Component({
  imports: [FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonSpinner, IonTitle, IonToggle, IonToolbar, LoadStateComponent],
  providers: [PaymentSettingsViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/business/orders" text="" /></ion-buttons>
      <ion-title>Cobros y entregas</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        <section class="card">
          <div class="row"><div><strong>Pago por transferencia</strong><p class="muted">El cliente te transfiere y sube su comprobante. Tú confirmas que llegó.</p></div>
            <ion-toggle [checked]="vm.acceptsTransfers()" (ionChange)="vm.acceptsTransfers.set($event.detail.checked)" aria-label="Aceptar transferencias" /></div>
          @if (vm.acceptsTransfers()) {
            <div class="fields">
              <ion-input label="CLABE (18 dígitos)" labelPlacement="floating" fill="outline" inputmode="numeric" maxlength="22" [ngModel]="vm.clabe()" (ngModelChange)="vm.clabe.set($event ?? '')" />
              <ion-input label="Banco" labelPlacement="floating" fill="outline" maxlength="60" [ngModel]="vm.bank()" (ngModelChange)="vm.bank.set($event ?? '')" />
              <ion-input label="Titular de la cuenta" labelPlacement="floating" fill="outline" maxlength="120" [ngModel]="vm.holder()" (ngModelChange)="vm.holder.set($event ?? '')" />
            </div>
          }
        </section>
        <section class="card">
          <div class="row"><div><strong>Pasar a recoger</strong><p class="muted">El cliente elige recoger su pedido en tu negocio en vez de envío.</p></div>
            <ion-toggle [checked]="vm.acceptsPickup()" (ionChange)="vm.acceptsPickup.set($event.detail.checked)" aria-label="Permitir pasar a recoger" /></div>
          @if (vm.acceptsPickup()) {
            <div class="fields"><ion-input label="Dirección para recoger" labelPlacement="floating" fill="outline" maxlength="250" [ngModel]="vm.pickupAddress()" (ngModelChange)="vm.pickupAddress.set($event ?? '')" /></div>
          }
        </section>
        <div class="pad">
          @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
          @if (vm.saved()) { <p class="notice ok" role="status">{{ vm.saved() }}</p> }
          <ion-button expand="block" [disabled]="vm.busy()" (click)="vm.save()">@if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Guardar }</ion-button>
        </div>
      </app-load-state>
    </ion-content>`,
  styles: `
    .row { display: flex; align-items: flex-start; gap: 12px; justify-content: space-between; }
    .row strong { font-size: 16px; }
    .row p { margin: 4px 0 0; font-size: 13px; }
    .fields { display: grid; gap: 12px; margin-top: 14px; }
    .pad { padding: 0 14px 24px; }
    .pad .notice { margin: 0 0 12px; }
    .error { padding: 0; margin: 0 0 12px; }`
})
export class PaymentSettingsPage {
  readonly vm = inject(PaymentSettingsViewModel);

  ionViewWillEnter(): void { this.vm.load(); }
}
