import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonModal, IonRefresher, IonRefresherContent, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, businessOutline, cardOutline, cashOutline, closeOutline, receiptOutline, walletOutline } from 'ionicons/icons';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { Comanda } from '../../models/restaurant.model';
import { ComandasViewModel } from './comandas.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonModal, IonRefresher, IonRefresherContent, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar, LoadStateComponent],
  providers: [ComandasViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
        <ion-title>Pedidos</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [value]="vm.filter()" (ionChange)="vm.filter.set($any($event.detail.value))">
          <ion-segment-button value="open">Abiertas ({{ vm.open().length }})</ion-segment-button>
          <ion-segment-button value="served">Por cobrar ({{ vm.served().length }})</ion-segment-button>
          <ion-segment-button value="closed">Cerradas</ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="vm.load(); $any($event.target).complete()"><ion-refresher-content /></ion-refresher>
      @if (vm.error()) { <p class="notice" role="alert">{{ vm.error() }}</p> }
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        @for (order of vm.shown(); track order.id) {
          <article class="card comanda" [class]="'card comanda ' + order.status">
            <header>
              <div><strong class="table">{{ order.tableName }}</strong>
                <small>#{{ vm.short(order) }} · {{ order.createdAt | date: 'h:mm a' }} · {{ order.waiterName || 'Sin mesero' }}</small></div>
              <ion-badge [color]="order.status === 'cancelled' ? 'danger' : order.status === 'completed' ? 'success' : order.status === 'delivered' ? 'warning' : 'medium'">{{ vm.statusLabels[order.status] }}</ion-badge>
            </header>
            @for (item of order.items; track item.productId) {
              <div class="line"><span>{{ item.quantity }} × {{ item.productName }}</span><span>{{ item.lineTotal | currency: 'MXN' : 'symbol-narrow' }}</span></div>
            }
            @if (order.kitchenNote) { <p class="note">{{ order.kitchenNote }}</p> }
            <div class="line total-line"><span>Total</span><span>{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</span></div>
            @if (vm.paidWith(order)) { <p class="paid">{{ vm.paidWith(order) }}</p> }
            @if (order.status === 'delivered') {
              <ion-button expand="block" (click)="vm.startPay(order)" [disabled]="!!vm.busy()"><ion-icon slot="start" name="wallet-outline" /> Cobrar {{ order.total | currency: 'MXN' : 'symbol-narrow' }}</ion-button>
            } @else if (vm.next(order).length) {
              <div class="actions">
                @for (status of vm.next(order); track status) {
                  @if (status === 'cancelled') {
                    <ion-button fill="outline" color="danger" (click)="cancel(order)" [disabled]="!!vm.busy()">Cancelar</ion-button>
                  } @else {
                    <ion-button (click)="vm.change(order, status)" [disabled]="!!vm.busy()">
                      @if (vm.busy() === order.id) { <ion-spinner name="crescent" /> } @else { {{ vm.actionLabel(status) }} }
                    </ion-button>
                  }
                }
              </div>
            }
          </article>
        } @empty {
          <div class="state"><ion-icon name="receipt-outline" /><h2>Sin comandas</h2>
            <p>{{ vm.filter() === 'open' ? 'Las comandas que envíes a cocina aparecen aquí.' : vm.filter() === 'served' ? 'No hay mesas pendientes de cobrar.' : 'Aún no hay comandas cobradas o canceladas.' }}</p></div>
        }
      </app-load-state>

      <ion-modal [isOpen]="!!vm.paying()" (didDismiss)="vm.closePay()" [initialBreakpoint]="1" [breakpoints]="[0, 1]" class="auto-sheet">
        <ng-template>
          @if (vm.paying(); as order) {
            <div class="pay">
              <header><div><span class="eyebrow">Cobrar en caja</span><h2>{{ order.tableName }} · #{{ vm.short(order) }}</h2></div>
                <ion-button fill="clear" aria-label="Cerrar" (click)="vm.closePay()"><ion-icon slot="icon-only" name="close-outline" /></ion-button></header>
              <p class="pay-total"><span>Total</span><strong>{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
              <div class="methods" role="radiogroup" aria-label="Método de pago">
                @for (method of methods; track method.id) {
                  <button type="button" role="radio" [attr.aria-checked]="vm.payMethod() === method.id" (click)="vm.payMethod.set(method.id)"><ion-icon [name]="method.icon" />{{ vm.payLabels[method.id] }}</button>
                }
              </div>
              @if (vm.payMethod() === 'cash') {
                <ion-input type="number" inputmode="decimal" label="¿Con cuánto paga? (opcional)" labelPlacement="stacked" fill="outline" [placeholder]="(order.total | currency: 'MXN' : 'symbol-narrow') ?? ''" [ngModel]="vm.received()" (ngModelChange)="vm.received.set($event ?? '')" />
                @if (vm.changeDue(); as due) { <p class="change" [class.short]="due < 0">{{ due < 0 ? 'Faltan ' + ((-due) | currency: 'MXN' : 'symbol-narrow') : 'Cambio: ' + (due | currency: 'MXN' : 'symbol-narrow') }}</p> }
              } @else {
                <ion-input label="Referencia (opcional)" labelPlacement="stacked" fill="outline" maxlength="250" [placeholder]="vm.payMethod() === 'card' ? 'Últimos 4 dígitos o folio de la terminal' : 'Folio o rastreo de la transferencia'" [ngModel]="vm.reference()" (ngModelChange)="vm.reference.set($event ?? '')" />
              }
              @if (vm.payError()) { <p class="error" role="alert">{{ vm.payError() }}</p> }
              <ion-button expand="block" (click)="vm.pay()" [disabled]="!!vm.busy()">
                @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Cobrar {{ order.total | currency: 'MXN' : 'symbol-narrow' }} }
              </ion-button>
            </div>
          }
        </ng-template>
      </ion-modal>
    </ion-content>`,
  styles: `
    ion-segment { margin: 0 12px 8px; width: auto; }
    ion-segment-button { font-size: 13px; }
    .comanda { border-left: 4px solid #cfc9bb; }
    .comanda.preparing { border-left-color: #d9a441; }
    .comanda.ready { border-left-color: #1f9d55; }
    .comanda.delivered { border-left-color: #8d7350; }
    .comanda.cancelled { opacity: .7; }
    .comanda header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 8px; }
    .table { display: block; font: 600 21px/1.15 var(--posnex-display); }
    .comanda small { color: var(--posnex-muted); font-size: 12px; }
    .line { font-size: 14px; }
    .note { margin: 6px 0 0; padding: 7px 10px; border-radius: 8px; background: #f7f5f0; font-size: 13px; }
    .paid { margin: 8px 0 0; color: #3f7a4f; font-size: 13px; font-weight: 600; }
    .comanda > ion-button { margin-top: 12px; }
    .actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .actions ion-button { margin: 0; }
    .pay { padding: 18px 18px calc(18px + var(--ion-safe-area-bottom, 0px)); display: grid; gap: 12px; }
    .pay header { display: flex; justify-content: space-between; align-items: flex-start; }
    .pay h2 { margin: 4px 0 0; font: 500 22px var(--posnex-display); }
    .pay-total { display: flex; justify-content: space-between; align-items: baseline; margin: 0; padding: 12px 14px; border-radius: 10px; background: #f7f5f0; }
    .pay-total strong { font-size: 22px; }
    .methods { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .methods button { display: grid; justify-items: center; gap: 6px; padding: 12px 4px; border: 2px solid #e3dfd5; border-radius: 10px; background: #fff; color: #45433d; font: 600 13px var(--ion-font-family); }
    .methods button ion-icon { font-size: 20px; }
    .methods button[aria-checked=true] { border-color: #2f6b4a; background: #f3f8f4; color: #2f6b4a; }
    .change { margin: 0; padding: 9px 12px; border-radius: 8px; background: #e3f4e9; color: #1d6b3d; font-weight: 700; }
    .change.short { background: #fbeae7; color: #8c241a; }
    .error { margin: 0; padding: 0; }
    ion-modal.auto-sheet { --height: auto; }`
})
export class ComandasPage {
  readonly vm = inject(ComandasViewModel);
  private readonly confirm = inject(ConfirmDialog);
  readonly methods = [{ id: 'cash' as const, icon: 'cash-outline' }, { id: 'card' as const, icon: 'card-outline' }, { id: 'transfer' as const, icon: 'business-outline' }];

  constructor() { addIcons({ addOutline, businessOutline, cardOutline, cashOutline, closeOutline, receiptOutline, walletOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }

  async cancel(order: Comanda): Promise<void> {
    if (await this.confirm.ask('Cancelar comanda', `¿Cancelar la comanda de ${order.tableName}? Lo que ya salió del inventario regresa.`, 'Cancelar comanda')) this.vm.change(order, 'cancelled');
  }
}
