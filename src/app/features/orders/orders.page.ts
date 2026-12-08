import { CurrencyPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { bagHandleOutline, settingsOutline, shareSocialOutline } from 'ionicons/icons';
import { LoadStateComponent } from '../shared/load-state.component';
import { OrdersViewModel } from './orders.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonTitle, IonToolbar, LoadStateComponent, NgTemplateOutlet],
  providers: [OrdersViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Pedidos</ion-title>
      <ion-buttons slot="end">
        <ion-button aria-label="Cobros y entregas" (click)="vm.showSettings()"><ion-icon slot="icon-only" name="settings-outline" /></ion-button>
        <ion-button (click)="vm.showLink()"><ion-icon slot="start" name="share-social-outline" />Mi link</ion-button>
      </ion-buttons>
    </ion-toolbar></ion-header>
    <ion-content>
      @if (vm.canEnableAlerts()) {
        <div class="notice alerts"><span>Recibe una notificación cuando un cliente haga un pedido.</span>
          <ion-button size="small" (click)="vm.enableAlerts()">Activar</ion-button></div>
      }
      @if (vm.refreshError()) { <p class="notice" role="alert">{{ vm.refreshError() }}</p> }
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        @if (vm.active().length) {
          <ion-list lines="full">
            <ion-list-header><ion-label>Activos</ion-label></ion-list-header>
            @for (order of vm.active(); track order.id) { <ng-container *ngTemplateOutlet="row; context: { $implicit: order }" /> }
          </ion-list>
        }
        @if (vm.closed().length) {
          <ion-list lines="full">
            <ion-list-header><ion-label>Anteriores</ion-label></ion-list-header>
            @for (order of vm.closed(); track order.id) { <ng-container *ngTemplateOutlet="row; context: { $implicit: order }" /> }
          </ion-list>
        }
        @if (!vm.active().length && !vm.closed().length) {
          <div class="state"><ion-icon name="bag-handle-outline" /><h2>Sin pedidos</h2><p>Comparte tu link para que tus clientes vean el menú y te pidan.</p>
            <ion-button (click)="vm.showLink()">Compartir mi link</ion-button></div>
        }
      </app-load-state>
      <ng-template #row let-order>
        <ion-item button detail (click)="vm.open(order)">
          <ion-label><h2>{{ order.customerName }}</h2>
            <p>{{ order.total | currency: 'MXN' : 'symbol-narrow' }} · {{ order.createdAt | date: 'dd/MM/yyyy HH:mm' }}</p>
            @if (order.fulfillment === 'pickup' || order.payment?.method === 'transfer') {
              <p class="tags">@if (order.fulfillment === 'pickup') { <span>Recoge en tienda</span> }@if (order.payment?.method === 'transfer') { <span [class.review]="order.payment?.status === 'in_review'">{{ vm.payment(order) }}</span> }</p>
            }</ion-label>
          <ion-badge slot="end" [color]="order.status === 'pending' ? 'danger' : order.status === 'confirmed' ? 'primary' : 'medium'">{{ vm.status(order) }}</ion-badge>
        </ion-item>
      </ng-template>
    </ion-content>`,
  styles: `.alerts { display: flex; align-items: center; gap: 12px; } .alerts span { flex: 1; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px !important; }
    .tags span { padding: 2px 8px; border-radius: 99px; background: #f1eee8; color: #56534d; font-size: 12px; font-weight: 600; }
    .tags span.review { background: #e6effb; color: #234a86; }`
})
export class OrdersPage {
  readonly vm = inject(OrdersViewModel);

  constructor() { addIcons({ bagHandleOutline, settingsOutline, shareSocialOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
