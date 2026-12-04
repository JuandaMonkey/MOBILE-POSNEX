import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonProgressBar, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { OrderDetailViewModel } from './order-detail.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonProgressBar, IonSpinner, IonTitle, IonToolbar, LoadStateComponent],
  providers: [OrderDetailViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/business/orders" text="" /></ion-buttons>
      <ion-title>Pedido</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <app-load-state [loading]="vm.loading()" [error]="vm.order() ? '' : vm.loadError()" (retry)="vm.load()">
        @if (vm.order(); as order) {
          <div class="form">
            <p class="head"><strong>{{ order.customerName }}</strong> <ion-badge [color]="order.status === 'pending' ? 'danger' : order.status === 'confirmed' ? 'primary' : 'medium'">{{ vm.status() }}</ion-badge></p>
            <p class="muted">{{ order.createdAt | date: 'dd/MM/yyyy HH:mm' }} · {{ order.folio.slice(-6).toUpperCase() }}</p>
            <p><a [href]="'tel:' + order.customerPhone">{{ order.customerPhone }}</a></p>
            @if (order.address; as address) {
              <p>{{ vm.address() }}@if (address.references) {<br>{{ address.references }}}
                @if (vm.mapUrl()) { <br><a target="_blank" rel="noopener" [href]="vm.mapUrl()">Ver en el mapa</a> }</p>
            }
            @if (order.note) { <p><strong>Nota:</strong> {{ order.note }}</p> }
            <ion-list lines="full">
              @for (item of order.items; track item.productId) {
                <ion-item>
                  <ion-label class="ion-text-wrap"><h2>{{ item.productName }}</h2><p>{{ item.quantity }} × {{ item.unitPrice | currency: 'MXN' : 'symbol-narrow' }}</p></ion-label>
                  <strong slot="end">{{ item.lineTotal | currency: 'MXN' : 'symbol-narrow' }}</strong>
                </ion-item>
              }
            </ion-list>
            <p class="total"><span>Total en efectivo</span><strong>{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
            @if (order.simulatedDelivery; as delivery) {
              <div class="notice"><strong>Entrega simulada</strong><br>{{ vm.delivery() }}
                <ion-progress-bar aria-label="Avance de la entrega simulada" [value]="delivery.progress" />
                No se envió nada a Uber Direct.</div>
            }
            @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
            @if (vm.message()) { <p class="muted" role="status">{{ vm.message() }}</p> }
            @if (order.status === 'pending') {
              <ion-button expand="block" [disabled]="vm.busy()" (click)="vm.change('accept')">
                @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Aceptar pedido }
              </ion-button>
              <ion-button expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="cancel('Rechazar pedido', 'El cliente verá que no lo aceptaste.')">Rechazar</ion-button>
            } @else if (order.status === 'confirmed') {
              <ion-button expand="block" [disabled]="vm.busy()" (click)="vm.change('complete')">
                @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Entregado y cobrado }
              </ion-button>
              <ion-button expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="cancel('Cancelar pedido', 'Sus productos regresan al inventario. No se puede deshacer.')">Cancelar pedido</ion-button>
            }
          </div>
        }
      </app-load-state>
    </ion-content>`,
  styles: `
    .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 18px; overflow-wrap: anywhere; }
    ion-progress-bar { margin: 10px 0; }`
})
export class OrderDetailPage {
  private readonly confirm = inject(ConfirmDialog);
  readonly vm = inject(OrderDetailViewModel);

  constructor() { this.vm.load(); }

  async cancel(title: string, message: string): Promise<void> {
    if (await this.confirm.ask(title, message, title)) this.vm.change('cancel');
  }
}
