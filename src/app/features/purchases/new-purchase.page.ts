import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonInput, IonItem, IonLabel, IonList, IonModal, IonSearchbar, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ScanButtonComponent } from '../scan/scan-button.component';
import { ProductPickerComponent } from '../shared/product-picker.component';
import { NewPurchaseViewModel } from './new-purchase.view-model';

@Component({
  imports: [CurrencyPipe, FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonInput, IonItem, IonLabel, IonList, IonModal, IonSearchbar, IonSpinner, IonTitle, IonToolbar, ProductPickerComponent, ScanButtonComponent],
  providers: [NewPurchaseViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/business/purchases" text="" /></ion-buttons>
        <ion-title>Nueva compra</ion-title>
      </ion-toolbar>
      <ion-toolbar class="search">
        <ion-searchbar placeholder="Nombre, SKU o código" [value]="vm.query()" (ionInput)="vm.search($event.detail.value ?? '')" />
        <app-scan-button slot="end" (code)="vm.addByCode($event)" />
      </ion-toolbar>
    </ion-header>
    <ion-content><app-product-picker [vm]="vm" /></ion-content>
    <ion-footer class="summary">
      <ion-button expand="block" [disabled]="!vm.units()" (click)="vm.review()">
        {{ vm.units() ? 'Revisar compra · ' + vm.units() + (vm.units() === 1 ? ' unidad' : ' unidades') : 'Elige productos' }}
      </ion-button>
    </ion-footer>
    <ion-modal [canDismiss]="!vm.busy()" [isOpen]="vm.reviewing()" (didDismiss)="vm.reviewClosed()">
      <ng-template>
        <ion-header><ion-toolbar>
          <ion-title>Revisar compra</ion-title>
          <ion-buttons slot="end"><ion-button [disabled]="vm.busy()" (click)="vm.reviewing.set(false)">Volver</ion-button></ion-buttons>
        </ion-toolbar></ion-header>
        <ion-content class="ion-padding">
          <form class="form" (ngSubmit)="vm.save()">
            <ion-input name="supplier" label="Proveedor" labelPlacement="floating" fill="outline" [maxlength]="120" [(ngModel)]="vm.supplier" />
            <ion-input name="note" label="Nota o factura (opcional)" labelPlacement="floating" fill="outline" [maxlength]="250" [(ngModel)]="vm.note" />
            <ion-list lines="full">
              @for (line of vm.lines(); track line.product.id) {
                <ion-item>
                  <ion-label class="ion-text-wrap"><h2>{{ line.product.name }}</h2><p>{{ line.quantity }} {{ line.quantity === 1 ? 'unidad' : 'unidades' }}</p></ion-label>
                  <ion-input slot="end" class="cost" [name]="'cost-' + line.product.id" label="Costo c/u" labelPlacement="stacked" inputmode="decimal" [maxlength]="13"
                    [value]="vm.cost(line.product)" (ionInput)="vm.setCost(line.product, $event.detail.value ?? '')" />
                </ion-item>
              }
            </ion-list>
            <p class="total"><span>Total</span><strong>{{ vm.total() | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
            <p class="muted">Al guardar suben las existencias y se actualiza el costo de cada producto.</p>
            @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
            <ion-button type="submit" expand="block" [disabled]="vm.busy()">
              @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Registrar compra }
            </ion-button>
          </form>
        </ion-content>
      </ng-template>
    </ion-modal>`,
  styles: `ion-input.cost[slot="end"] { flex: 0 0 88px; width: 88px; min-width: 88px; margin: 0; }`
})
export class NewPurchasePage {
  readonly vm = inject(NewPurchaseViewModel);

  constructor() { this.vm.load(); }
}
