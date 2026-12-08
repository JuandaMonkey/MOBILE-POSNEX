import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonSearchbar, IonSelect, IonSelectOption, IonSpinner, IonTextarea, IonTitle, IonToolbar, IonBackButton } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, checkmarkCircleOutline, restaurantOutline, trashOutline } from 'ionicons/icons';
import { LoadStateComponent } from '../shared/load-state.component';
import { PosViewModel } from './pos.view-model';

@Component({
  imports: [CurrencyPipe, FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonSearchbar, IonSelect, IonSelectOption, IonSpinner, IonTextarea, IonTitle, IonToolbar, LoadStateComponent],
  providers: [PosViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
        <ion-title>Punto de venta</ion-title>
        @if (vm.pieces()) { <ion-buttons slot="end"><ion-button aria-label="Vaciar comanda" (click)="vm.clear()"><ion-icon slot="icon-only" name="trash-outline" /></ion-button></ion-buttons> }
      </ion-toolbar>
      <ion-toolbar class="search"><ion-searchbar placeholder="Buscar en el menú" [ngModel]="vm.query()" (ngModelChange)="vm.query.set($event ?? '')" /></ion-toolbar>
    </ion-header>
    <ion-content>
      @if (vm.sent()) { <p class="notice ok" role="status"><ion-icon name="checkmark-circle-outline" /> {{ vm.sent() }}</p> }
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        <p class="section-title">Mesa</p>
        <div class="chips">
          @for (table of vm.tables; track table) {
            <button type="button" class="chip" [class.selected]="vm.table() === table" (click)="vm.table.set(table)">{{ table }}</button>
          }
        </div>
        <div class="card waiter">
          @if (vm.activeWaiters().length) {
            <ion-select label="Mesero" labelPlacement="stacked" interface="action-sheet" cancelText="Cancelar" [ngModel]="vm.waiterId()" (ngModelChange)="vm.waiterId.set($event)">
              @for (waiter of vm.activeWaiters(); track waiter.id) { <ion-select-option [value]="waiter.id">{{ waiter.name }}</ion-select-option> }
            </ion-select>
          } @else { <p class="muted">No hay meseros en turno. Agrégalos o márcalos en turno en la pestaña Meseros.</p> }
        </div>
        <div class="chips">
          <button type="button" class="chip" [class.selected]="!vm.category()" (click)="vm.category.set('')">Todo</button>
          @for (category of vm.categories(); track category) {
            <button type="button" class="chip" [class.selected]="vm.category() === category" (click)="vm.category.set(category)">{{ category }}</button>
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
                  <button type="button" (click)="vm.change(item, -1)" [attr.aria-label]="'Quitar ' + item.name">−</button>
                  <output>{{ q }}</output>
                  <button type="button" (click)="vm.change(item, 1)" [disabled]="q >= vm.max(item)" [attr.aria-label]="'Agregar otro ' + item.name">+</button>
                </div>
              } @else {
                <button type="button" class="dish-add" (click)="vm.change(item, 1)" [attr.aria-label]="'Agregar ' + item.name"><ion-icon name="add-outline" /> Agregar</button>
              }
            </article>
          } @empty { <div class="state"><ion-icon name="restaurant-outline" /><h2>Sin platillos</h2><p>Agrega platillos disponibles en la pestaña Menú.</p></div> }
        </div>
        @if (vm.pieces()) {
          <section class="card">
            <span class="eyebrow">Comanda · {{ vm.table() }}</span>
            @for (line of vm.lines(); track line.item.id) {
              <div class="line"><span>{{ line.quantity }} × {{ line.item.name }}</span><span>{{ line.quantity * line.item.price | currency: 'MXN' : 'symbol-narrow' }}</span></div>
            }
            <ion-textarea label="Nota para cocina (opcional)" labelPlacement="stacked" fill="outline" rows="2" maxlength="500" placeholder="Sin cebolla, término medio…" [ngModel]="vm.note()" (ngModelChange)="vm.note.set($event ?? '')" />
          </section>
        }
      </app-load-state>
    </ion-content>
    <ion-footer>
      <div class="summary">
        @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
        <ion-button expand="block" [disabled]="vm.busy() || !vm.pieces() || !vm.waiterId()" (click)="vm.send()">
          @if (vm.busy()) { <ion-spinner name="crescent" /> } @else {
            <span class="send">Enviar a cocina{{ vm.pieces() ? ' (' + vm.pieces() + ')' : '' }}</span><span>{{ vm.total() | currency: 'MXN' : 'symbol-narrow' }}</span>
          }
        </ion-button>
      </div>
    </ion-footer>`,
  styles: `
    .section-title { margin-top: 14px; }
    .waiter { padding: 4px 14px; }
    .waiter p { margin: 10px 0; font-size: 14px; }
    .chips + .chips, .card + .chips { margin-top: 4px; }
    .menu { margin-top: 10px; padding-bottom: 8px; }
    .menu .state { grid-column: 1 / -1; }
    .notice ion-icon { vertical-align: -2px; }
    .card ion-textarea { margin-top: 12px; }
    .summary .error { margin: 0 0 8px; padding: 0; }
    .summary ion-button::part(native) { justify-content: space-between; }
    .summary ion-button span { flex: 1; text-align: left; }
    .summary ion-button span + span { text-align: right; }`
})
export class PosPage {
  readonly vm = inject(PosViewModel);

  constructor() { addIcons({ addOutline, checkmarkCircleOutline, restaurantOutline, trashOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
