import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonInput, IonRefresher, IonRefresherContent, IonSearchbar, IonSpinner, IonTextarea, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, businessOutline, cashOutline, checkmarkCircleOutline, checkmarkOutline, logOutOutline, walletOutline } from 'ionicons/icons';
import { WaiterViewModel } from './waiter.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonInput, IonRefresher, IonRefresherContent, IonSearchbar, IonSpinner, IonTextarea, IonTitle, IonToolbar],
  providers: [WaiterViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        @if (vm.draft()) {
          <ion-buttons slot="start"><ion-button aria-label="Volver a mis mesas" (click)="vm.closeDraft()"><ion-icon slot="icon-only" name="arrow-back-outline" /></ion-button></ion-buttons>
          <ion-title>{{ vm.draft()?.order ? 'Cambiar comanda' : 'Nueva comanda' }}</ion-title>
        } @else {
          <ion-title><span class="who">{{ vm.session()?.businessName }}<small>Mesero: {{ vm.session()?.waiterName }}</small></span></ion-title>
          <ion-buttons slot="end"><ion-button (click)="vm.logout()"><ion-icon slot="start" name="log-out-outline" /> Salir</ion-button></ion-buttons>
        }
      </ion-toolbar>
      @if (vm.draft()) {
        <ion-toolbar class="search"><ion-searchbar placeholder="Buscar en el menú" [ngModel]="vm.query()" (ngModelChange)="vm.query.set($event ?? '')" /></ion-toolbar>
      }
    </ion-header>
    <ion-content>
      @if (vm.loadError()) { <div class="state"><p role="alert">{{ vm.loadError() }}</p><ion-button (click)="vm.load()">Reintentar</ion-button></div> }
      @else if (vm.draft(); as d) {
        @if (d.order && d.order.status !== 'pending') { <p class="notice">Ya está en cocina: puedes agregar platillos, pero no quitar lo que ya se está preparando.</p> }
        <p class="section-title">Mesa</p>
        <div class="chips">
          @for (table of vm.tables; track table) {
            <button type="button" class="chip" [class.selected]="d.table === table" [class.busy]="vm.busyTables().has(table) && d.order?.tableName !== table" (click)="vm.setTable(table)">{{ table }}</button>
          }
        </div>
        <div class="dish-grid menu">
          @for (item of vm.visible(); track item.id) {
            <article class="dish-card">
              <div class="dish-photo">
                @if (item.imageUrl) { <img [src]="item.imageUrl" [alt]="item.name" loading="lazy"> } @else { <span aria-hidden="true">{{ item.name.slice(0, 1) }}</span> }
                @if (vm.quantity(item); as q) { <b class="dish-count" aria-hidden="true">{{ q }}</b> }
              </div>
              <div class="dish-info"><small>{{ item.category }}</small><strong>{{ item.name }}</strong><span>{{ item.price | currency: 'MXN' : 'symbol-narrow' }}</span></div>
              @if (vm.quantity(item); as q) {
                <div class="dish-stepper">
                  <button type="button" (click)="vm.change(item, -1)" [disabled]="q <= vm.min(item)" [attr.aria-label]="'Quitar ' + item.name">−</button>
                  <output>{{ q }}</output>
                  <button type="button" (click)="vm.change(item, 1)" [disabled]="q >= vm.max(item)" [attr.aria-label]="'Agregar otro ' + item.name">+</button>
                </div>
              } @else {
                <button type="button" class="dish-add" (click)="vm.change(item, 1)" [attr.aria-label]="'Agregar ' + item.name"><ion-icon name="add-outline" /> Agregar</button>
              }
            </article>
          } @empty { <p class="state">{{ vm.menu().length ? 'Nada coincide con la búsqueda.' : 'Cargando menú…' }}</p> }
        </div>
        <section class="card">
          <span class="eyebrow">Resumen</span>
          @for (line of vm.lines(); track line.id) {
            <div class="line"><span>{{ line.quantity }} × {{ line.name }}</span><span>{{ line.quantity * line.price | currency: 'MXN' : 'symbol-narrow' }}</span></div>
          } @empty { <p class="muted">Toca <strong>Agregar</strong> en los platillos que pidió la mesa.</p> }
          <ion-textarea label="Nota para cocina (opcional)" labelPlacement="stacked" fill="outline" rows="2" maxlength="500" placeholder="Sin cebolla, término medio…" [ngModel]="d.note" (ngModelChange)="vm.setNote($event ?? '')" />
        </section>
      } @else {
        <ion-refresher slot="fixed" (ionRefresh)="vm.load(); $any($event.target).complete()"><ion-refresher-content /></ion-refresher>
        @if (vm.notice()) { <p class="notice ok" role="status"><ion-icon name="checkmark-circle-outline" /> {{ vm.notice() }}</p> }
        @if (vm.error() && !vm.charge()) { <p class="notice" role="alert">{{ vm.error() }}</p> }
        <div class="pad"><ion-button expand="block" (click)="vm.newComanda()"><ion-icon slot="start" name="add-outline" /> Nueva comanda</ion-button></div>

        <p class="section-title">Mesas abiertas <small class="count">{{ vm.open().length }}</small></p>
        @for (order of vm.open(); track order.id) {
          <article class="card comanda" [class]="'card comanda ' + order.status">
            <header><div><strong class="table">{{ order.tableName }}</strong>
              <small>#{{ vm.short(order) }} · {{ order.createdAt | date: 'h:mm a' }} · {{ vm.pieceCount(order) }} {{ vm.pieceCount(order) === 1 ? 'platillo' : 'platillos' }}</small></div>
              <span class="state-tag">{{ vm.statusLabels[order.status] }}</span></header>
            @for (item of order.items; track item.productId) { <div class="line"><span>{{ item.quantity }} × {{ item.productName }}</span><span>{{ item.lineTotal | currency: 'MXN' : 'symbol-narrow' }}</span></div> }
            @if (order.kitchenNote) { <p class="note">{{ order.kitchenNote }}</p> }
            <div class="line total-line"><span>Total</span><span>{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</span></div>
            <div class="actions">
              <ion-button class="add wide" (click)="vm.editComanda(order)" [disabled]="!!vm.busy()"><ion-icon slot="start" name="add-outline" /> Agregar o cambiar</ion-button>
              <ion-button fill="outline" (click)="vm.markServed(order)" [disabled]="!!vm.busy()"><ion-icon slot="start" name="checkmark-outline" /> Servida</ion-button>
              @if (order.status !== 'ready') {
                <ion-button fill="outline" color="danger" (click)="vm.cancel(order)" [disabled]="vm.busy() === order.id">{{ vm.confirmCancel() === order.id ? '¿Seguro? Toca otra vez' : 'Cancelar' }}</ion-button>
              }
            </div>
          </article>
        } @empty { <p class="muted pad">No tienes mesas abiertas. Toca <strong>Nueva comanda</strong> cuando llegue una mesa.</p> }

        @if (vm.served().length) {
          <p class="section-title">Servidas, falta cobrar <small class="count">{{ vm.served().length }}</small></p>
          @for (order of vm.served(); track order.id) {
            <article class="card comanda delivered">
              <header><div><strong class="table">{{ order.tableName }}</strong><small>#{{ vm.short(order) }} · {{ order.createdAt | date: 'h:mm a' }}</small></div>
                <span class="state-tag">{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</span></header>
              @if (!vm.session()?.canCharge) { <p class="muted">Se cobra en caja.</p> }
              @else if (vm.charge()?.orderId === order.id) {
                <div class="charge">
                  <p class="charge-title">¿Cómo paga {{ order.tableName }}?</p>
                  <div class="choice-list" role="radiogroup" aria-label="Forma de pago">
                    <button type="button" class="choice" role="radio" [attr.aria-checked]="vm.charge()?.method === 'cash'" (click)="vm.setCharge({ method: 'cash' })">
                      <ion-icon name="cash-outline" /><span><strong>Efectivo</strong><small>Recibes el dinero en la mesa</small></span></button>
                    <button type="button" class="choice" role="radio" [attr.aria-checked]="vm.charge()?.method === 'transfer'" (click)="vm.setCharge({ method: 'transfer' })">
                      <ion-icon name="business-outline" /><span><strong>Transferencia</strong><small>El cliente te enseña el comprobante</small></span></button>
                  </div>
                  @if (vm.charge()?.method === 'cash') {
                    <ion-input type="number" inputmode="decimal" label="¿Con cuánto paga? (opcional)" labelPlacement="stacked" fill="outline" [ngModel]="vm.charge()?.received" (ngModelChange)="vm.setCharge({ received: $event ?? '' })" />
                    @if (vm.changeDue(order); as due) { <p class="change" [class.short]="due < 0">{{ due < 0 ? 'Faltan ' + ((-due) | currency: 'MXN' : 'symbol-narrow') : 'Cambio: ' + (due | currency: 'MXN' : 'symbol-narrow') }}</p> }
                  } @else {
                    @if (vm.session()?.transferTo; as account) {
                      <dl class="transfer"><div><dt>CLABE · {{ account.bank }}</dt><dd>{{ vm.groupClabe(account.clabe) }}</dd></div><div><dt>A nombre de</dt><dd>{{ account.holder }}</dd></div></dl>
                    } @else { <p class="muted">Pide al encargado los datos de la cuenta del negocio.</p> }
                    <ion-input label="Referencia o folio (opcional)" labelPlacement="stacked" fill="outline" maxlength="250" placeholder="Ej. 4821" [ngModel]="vm.charge()?.reference" (ngModelChange)="vm.setCharge({ reference: $event ?? '' })" />
                    <p class="muted small">Cobra solo cuando veas la transferencia hecha en el teléfono del cliente.</p>
                  }
                  @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
                  <ion-button expand="block" (click)="vm.collect(order)" [disabled]="vm.busy() === order.id">
                    @if (vm.busy() === order.id) { <ion-spinner name="crescent" /> } @else { Cobrar {{ order.total | currency: 'MXN' : 'symbol-narrow' }} }
                  </ion-button>
                  <ion-button expand="block" fill="clear" (click)="vm.charge.set(null); vm.error.set('')">Ahora no</ion-button>
                </div>
              } @else {
                <ion-button expand="block" (click)="vm.startCharge(order)" [disabled]="!!vm.busy()"><ion-icon slot="start" name="wallet-outline" /> Cobrar {{ order.total | currency: 'MXN' : 'symbol-narrow' }}</ion-button>
              }
            </article>
          }
        }

        @if (vm.collected().total) {
          <section class="card collected">
            <div class="line head"><strong>Cobraste hoy</strong><strong>{{ vm.collected().total | currency: 'MXN' : 'symbol-narrow' }}</strong></div>
            <div class="line"><span>Efectivo · entrégalo en caja</span><span>{{ vm.collected().cash | currency: 'MXN' : 'symbol-narrow' }}</span></div>
            <div class="line"><span>Transferencias</span><span>{{ vm.collected().transfer | currency: 'MXN' : 'symbol-narrow' }}</span></div>
          </section>
        }
        @if (vm.closed().length) {
          <details class="card closed"><summary>Cerradas hoy ({{ vm.closed().length }})</summary>
            @for (order of vm.closed(); track order.id) {
              <div class="line"><span>{{ order.tableName }} · #{{ vm.short(order) }} · {{ vm.statusLabels[order.status] }}</span><span>{{ order.total | currency: 'MXN' : 'symbol-narrow' }}</span></div>
            }
          </details>
        }
      }
    </ion-content>
    @if (vm.draft(); as d) {
      <ion-footer><div class="summary">
        @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
        <ion-button expand="block" (click)="vm.send()" [disabled]="vm.busy() === 'send' || !vm.pieces() || !d.table.trim() || !vm.changed()">
          @if (vm.busy() === 'send') { <ion-spinner name="crescent" /> } @else {
            <span>{{ d.order ? 'Guardar cambios' : 'Enviar a cocina' }}{{ vm.pieces() ? ' (' + vm.pieces() + ')' : '' }}</span><span>{{ vm.total() | currency: 'MXN' : 'symbol-narrow' }}</span>
          }
        </ion-button>
      </div></ion-footer>
    }`,
  styles: `
    .who { display: grid; line-height: 1.1; }
    .who small { font: 500 12px var(--ion-font-family); color: var(--posnex-muted); letter-spacing: 0; }
    .pad { padding: 14px 14px 0; }
    .count { padding: 2px 8px; border-radius: 99px; background: #f1eee8; color: #6d6a62; font: 600 12px var(--ion-font-family); vertical-align: 3px; }
    .menu { margin-top: 12px; }
    .menu .state { grid-column: 1 / -1; }
    .notice ion-icon { vertical-align: -2px; }
    .comanda { border-left: 4px solid #cfc9bb; }
    .comanda.preparing { border-left-color: #d9a441; } .comanda.ready { border-left-color: #1f9d55; } .comanda.delivered { border-left-color: #8d7350; }
    .comanda header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 8px; }
    .table { display: block; font: 600 21px/1.15 var(--posnex-display); }
    .comanda small { color: var(--posnex-muted); font-size: 12px; }
    .state-tag { flex: none; padding: 4px 10px; border-radius: 99px; background: #f1eee8; font-size: 12px; font-weight: 700; }
    .line { font-size: 14px; }
    .note { margin: 6px 0 0; padding: 7px 10px; border-radius: 8px; background: #f7f5f0; font-size: 13px; }
    .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
    .actions ion-button { margin: 0; } .actions .wide { grid-column: 1 / -1; }
    .comanda > ion-button { margin-top: 12px; }
    .charge { display: grid; gap: 12px; margin-top: 12px; padding-top: 12px; border-top: 1px dashed #e3dfd5; }
    .charge-title { margin: 0; font-weight: 700; }
    .change { margin: 0; padding: 9px 12px; border-radius: 8px; background: #e3f4e9; color: #1d6b3d; font-weight: 700; }
    .change.short { background: #fbeae7; color: #8c241a; }
    .transfer { display: grid; gap: 8px; margin: 0; }
    .transfer div { padding: 10px 12px; border: 1px solid #dde6f2; border-radius: 10px; background: #f7faff; }
    .transfer dt { color: #6d6a62; font-size: 12px; font-weight: 600; }
    .transfer dd { margin: 2px 0 0; font-weight: 700; font-variant-numeric: tabular-nums; }
    .small { margin: 0; font-size: 13px; }
    .error { margin: 0; padding: 0; }
    .collected { border-left: 4px solid #1f9d55; }
    .collected .head { font-size: 16px; }
    .closed summary { font-weight: 700; }
    .closed .line { color: #56534d; }
    .card ion-textarea { margin-top: 12px; }
    .summary .error { margin: 0 0 8px; }
    .summary ion-button::part(native) { justify-content: space-between; }
    .summary ion-button span { flex: 1; text-align: left; } .summary ion-button span + span { text-align: right; }`
})
export class WaiterPage {
  readonly vm = inject(WaiterViewModel);

  constructor() { addIcons({ addOutline, arrowBackOutline, businessOutline, cashOutline, checkmarkCircleOutline, checkmarkOutline, logOutOutline, walletOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
