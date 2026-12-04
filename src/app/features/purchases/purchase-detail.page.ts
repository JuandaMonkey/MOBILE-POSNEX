import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { PurchaseDetailViewModel } from './purchase-detail.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar, LoadStateComponent],
  providers: [PurchaseDetailViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/business/purchases" text="" /></ion-buttons>
      <ion-title>Compra</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        @if (vm.purchase(); as purchase) {
          <form class="form" (ngSubmit)="vm.save()">
            <p class="muted">{{ purchase.createdAt | date: 'dd/MM/yyyy HH:mm' }} @if (vm.cancelled()) { <ion-badge color="medium">Cancelada</ion-badge> }</p>
            <ion-input name="supplier" label="Proveedor" labelPlacement="floating" fill="outline" [maxlength]="120" [readonly]="vm.cancelled()" [(ngModel)]="vm.supplier" />
            <ion-input name="note" label="Nota o factura (opcional)" labelPlacement="floating" fill="outline" [maxlength]="250" [readonly]="vm.cancelled()" [(ngModel)]="vm.note" />
            <ion-list lines="full">
              @for (item of purchase.items; track item.productId) {
                <ion-item>
                  <ion-label class="ion-text-wrap"><h2>{{ item.productName }}</h2><p>{{ item.quantity }} × {{ item.unitCost | currency: 'MXN' : 'symbol-narrow' }}</p></ion-label>
                  <strong slot="end">{{ item.lineTotal | currency: 'MXN' : 'symbol-narrow' }}</strong>
                </ion-item>
              }
            </ion-list>
            <p class="total"><span>Total</span><strong>{{ purchase.total | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
            @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
            @if (vm.message()) { <p class="muted" role="status">{{ vm.message() }}</p> }
            @if (!vm.cancelled()) {
              <ion-button type="submit" expand="block" [disabled]="vm.busy()">
                @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Guardar cambios }
              </ion-button>
              <ion-button type="button" expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="cancel()">Cancelar compra</ion-button>
            }
          </form>
        }
      </app-load-state>
    </ion-content>`
})
export class PurchaseDetailPage {
  private readonly confirm = inject(ConfirmDialog);
  readonly vm = inject(PurchaseDetailViewModel);

  constructor() { this.vm.load(); }

  async cancel(): Promise<void> {
    if (await this.confirm.ask('Cancelar compra', 'Se restarán las existencias que sumó esta compra. No se puede deshacer.', 'Cancelar compra')) this.vm.cancel();
  }
}
