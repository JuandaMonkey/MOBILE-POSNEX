import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonProgressBar, IonSpinner, IonTextarea, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { OrderDetailViewModel } from './order-detail.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonProgressBar, IonSpinner, IonTextarea, IonTitle, IonToolbar, LoadStateComponent],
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
            @if (vm.pickup()) { <p class="pickup">Recoge en tienda</p> }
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
            <p class="total"><span>{{ vm.transfer() ? 'Total por transferencia' : 'Total en efectivo' }}</span><strong>{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
            @if (vm.transfer() && order.payment; as payment) {
              <section class="payment" [class]="'payment ' + payment.status">
                <p class="pay-head"><strong>{{ vm.paymentLabel() }}</strong><small>Referencia {{ payment.reference }}@if (payment.transferTo; as account) { · {{ account.bank }} ****{{ account.clabe.slice(-4) }} }</small></p>
                @if (payment.status === 'awaiting_proof') { <p class="muted">El cliente todavía no sube su comprobante.</p> }
                @if (payment.status === 'rejected') { <p class="muted">Lo rechazaste: {{ payment.rejectionReason }}. Esperando otro comprobante.</p> }
                @if (payment.status !== 'awaiting_proof') {
                  <ion-button fill="outline" expand="block" [disabled]="vm.receiptBusy()" (click)="vm.toggleReceipt()">{{ vm.receipt() ? 'Ocultar comprobante' : vm.receiptBusy() ? 'Abriendo…' : 'Ver comprobante' }}</ion-button>
                }
                @if (vm.receipt(); as receipt) {
                  @if (receipt.pdf) { <a class="pdf" [href]="receipt.url" target="_blank" rel="noopener">Abrir el comprobante (PDF)</a> }
                  @else { <img class="receipt" [src]="receipt.url" alt="Comprobante de transferencia del cliente"> }
                }
                @if (payment.status === 'in_review') {
                  <p class="muted">Revisa en tu banca que llegó {{ order.total | currency: 'MXN' : 'symbol-narrow' }} antes de confirmar.</p>
                  @if (vm.rejecting()) {
                    <ion-textarea label="¿Por qué lo rechazas?" labelPlacement="stacked" fill="outline" rows="2" maxlength="250" placeholder="No llegó el dinero, el monto no coincide…" [ngModel]="vm.reason()" (ngModelChange)="vm.reason.set($event ?? '')" />
                    <ion-button expand="block" color="danger" [disabled]="vm.busy()" (click)="vm.rejectPayment()">Rechazar comprobante</ion-button>
                    <ion-button expand="block" fill="clear" (click)="vm.rejecting.set(false)">Volver</ion-button>
                  } @else {
                    <ion-button expand="block" class="add" [disabled]="vm.busy()" (click)="vm.confirmPayment()">Sí llegó, confirmar</ion-button>
                    <ion-button expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="vm.rejecting.set(true)">No llegó, rechazar</ion-button>
                  }
                }
              </section>
            }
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
              <ion-button expand="block" [disabled]="vm.busy() || !vm.canComplete()" (click)="vm.change('complete')">
                @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { {{ vm.completeLabel() }} }
              </ion-button>
              @if (!vm.canComplete()) { <p class="muted small">Confirma la transferencia antes de entregarlo.</p> }
              <ion-button expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="cancel('Cancelar pedido', 'Sus productos regresan al inventario. No se puede deshacer.')">Cancelar pedido</ion-button>
            }
          </div>
        }
      </app-load-state>
    </ion-content>`,
  styles: `
    .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 18px; overflow-wrap: anywhere; }
    ion-progress-bar { margin: 10px 0; }
    .form > ion-list { margin: 0; }
    .pickup { display: inline-block; justify-self: start; padding: 4px 10px; border-radius: 99px; background: #eef8f1; color: #1d6b3d; font-weight: 700; font-size: 13px; }
    .payment { display: grid; gap: 10px; padding: 14px; border: 1px solid #cfe0f5; border-radius: 12px; background: #f7faff; }
    .payment.confirmed { border-color: #cfe7d6; background: #eef8f1; }
    .payment.rejected { border-color: #f0cdc8; background: #fff6f3; }
    .pay-head { display: grid; gap: 2px; margin: 0; }
    .pay-head small { color: var(--posnex-muted); }
    .payment p { margin: 0; }
    .payment ion-button { margin: 0; }
    .receipt { width: 100%; border-radius: 10px; border: 1px solid var(--posnex-line); }
    .pdf { font-weight: 600; }
    .small { margin: -8px 0 0; font-size: 13px; text-align: center; }`
})
export class OrderDetailPage {
  private readonly confirm = inject(ConfirmDialog);
  readonly vm = inject(OrderDetailViewModel);

  constructor() { this.vm.load(); }

  async cancel(title: string, message: string): Promise<void> {
    if (await this.confirm.ask(title, message, title)) this.vm.change('cancel');
  }
}
