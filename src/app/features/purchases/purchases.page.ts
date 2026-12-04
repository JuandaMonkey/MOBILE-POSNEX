import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonBackButton, IonBadge, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, cartOutline } from 'ionicons/icons';
import { LoadStateComponent } from '../shared/load-state.component';
import { PurchasesViewModel } from './purchases.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, IonBackButton, IonBadge, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar, LoadStateComponent],
  providers: [PurchasesViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Compras</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <app-load-state [loading]="vm.loading()" [error]="vm.error()" (retry)="vm.load()">
        <ion-list lines="full">
          @for (purchase of vm.purchases(); track purchase.id) {
            <ion-item button detail (click)="vm.open(purchase)">
              <ion-label>
                <h2>{{ purchase.supplierName }}</h2>
                <p>{{ purchase.createdAt | date: 'dd/MM/yyyy HH:mm' }}</p>
                @if (purchase.status === 'Cancelled') { <ion-badge color="medium">Cancelada</ion-badge> }
              </ion-label>
              <strong slot="end">{{ purchase.total | currency: 'MXN' : 'symbol-narrow' }}</strong>
            </ion-item>
          } @empty { <div class="state"><ion-icon name="cart-outline" /><h2>Sin compras</h2><p>Toca el botón + cuando llegue mercancía de un proveedor.</p></div> }
        </ion-list>
      </app-load-state>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Nueva compra" (click)="vm.create()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`
})
export class PurchasesPage {
  readonly vm = inject(PurchasesViewModel);

  constructor() { addIcons({ addOutline, cartOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
