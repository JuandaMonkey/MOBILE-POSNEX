import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonItem, IonLabel, IonList, IonModal, IonSearchbar, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ScanButtonComponent } from '../scan/scan-button.component';
import { ProductPickerComponent } from '../shared/product-picker.component';
import { NewSaleViewModel } from './new-sale.view-model';

@Component({
  imports: [CurrencyPipe, FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonItem, IonLabel, IonList, IonModal, IonSearchbar, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar, ProductPickerComponent, ScanButtonComponent],
  providers: [NewSaleViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/business/sales" text="" /></ion-buttons>
        <ion-title>Nueva venta</ion-title>
      </ion-toolbar>
      <ion-toolbar class="search">
        <ion-searchbar placeholder="Nombre, SKU o código" [value]="vm.query()" (ionInput)="vm.search($event.detail.value ?? '')" />
        <app-scan-button slot="end" (code)="vm.addByCode($event)" />
      </ion-toolbar>
    </ion-header>
    <ion-content><app-product-picker [vm]="vm" /></ion-content>
    <ion-footer class="summary">
      <ion-button expand="block" [disabled]="!vm.units()" (click)="vm.review()">
        {{ vm.units() ? 'Cobrar ' + (vm.total() | currency: 'MXN' : 'symbol-narrow') : 'Elige productos' }}
      </ion-button>
    </ion-footer>
    <ion-modal [canDismiss]="!vm.busy()" [isOpen]="vm.reviewing()" (didDismiss)="vm.reviewClosed()">
      <ng-template>
        <ion-header><ion-toolbar>
          <ion-title>Cobrar</ion-title>
          <ion-buttons slot="end"><ion-button [disabled]="vm.busy()" (click)="vm.reviewing.set(false)">Volver</ion-button></ion-buttons>
        </ion-toolbar></ion-header>
        <ion-content class="ion-padding">
          <form class="form" (ngSubmit)="vm.save()">
            <ion-list lines="full">
              @for (line of vm.lines(); track line.product.id) {
                <ion-item>
                  <ion-label class="ion-text-wrap"><h2>{{ line.product.name }}</h2><p>{{ line.quantity }} × {{ line.product.price | currency: 'MXN' : 'symbol-narrow' }}</p></ion-label>
                  <strong slot="end">{{ line.product.price * line.quantity | currency: 'MXN' : 'symbol-narrow' }}</strong>
                </ion-item>
              }
            </ion-list>
            <p class="total"><span>Total</span><strong>{{ vm.total() | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
            <ion-segment name="method" aria-label="Forma de pago" [(ngModel)]="vm.method">
              <ion-segment-button value="cash"><ion-label>Efectivo</ion-label></ion-segment-button>
              <ion-segment-button value="card"><ion-label>Tarjeta</ion-label></ion-segment-button>
              <ion-segment-button value="transfer"><ion-label>Transferencia</ion-label></ion-segment-button>
            </ion-segment>
            <p class="muted">POSNEX registra el pago, pero no cobra la tarjeta ni recibe la transferencia.</p>
            @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
            <ion-button type="submit" expand="block" [disabled]="vm.busy()">
              @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Registrar venta }
            </ion-button>
          </form>
        </ion-content>
      </ng-template>
    </ion-modal>`,
  styles: `ion-segment-button { min-width: 0; --padding-start: 4px; --padding-end: 4px; letter-spacing: 0; text-transform: none; }`
})
export class NewSalePage {
  readonly vm = inject(NewSaleViewModel);

  constructor() { this.vm.load(); }
}
