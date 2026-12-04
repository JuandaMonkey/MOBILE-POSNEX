import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSearchbar, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, cubeOutline, pricetagsOutline } from 'ionicons/icons';
import { ScanButtonComponent } from '../scan/scan-button.component';
import { LoadStateComponent } from '../shared/load-state.component';
import { InventoryViewModel } from './inventory.view-model';

@Component({
  imports: [CurrencyPipe, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSearchbar, IonTitle, IonToolbar, LoadStateComponent, ScanButtonComponent],
  providers: [InventoryViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
        <ion-title>{{ vm.business()?.name }}</ion-title>
        <ion-buttons slot="end"><ion-button aria-label="Categorías" (click)="vm.showCategories()"><ion-icon slot="icon-only" name="pricetags-outline" /></ion-button></ion-buttons>
      </ion-toolbar>
      <ion-toolbar class="search">
        <ion-searchbar placeholder="Nombre, SKU o código" [value]="vm.query()" (ionInput)="vm.search($event.detail.value ?? '')" />
        <app-scan-button slot="end" (code)="vm.search($event)" />
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <app-load-state [loading]="vm.loading()" [error]="vm.error()" (retry)="vm.load()">
        @if (vm.lowStock()) { <p class="notice">{{ vm.lowStock() === 1 ? '1 producto con pocas existencias' : vm.lowStock() + ' productos con pocas existencias' }}</p> }
        <ion-list lines="full">
          @for (product of vm.filtered(); track product.id) {
            <ion-item button detail (click)="vm.open(product)">
              <ion-label>
                <h2>{{ product.name }}</h2>
                <p>{{ product.sku }}{{ product.barcode ? ' · ' + product.barcode : '' }}</p>
                @if (!product.isActive) { <ion-badge color="medium">Inactivo</ion-badge> }
                @if (product.trackStock) { <ion-badge [color]="vm.isLow(product) ? 'warning' : 'success'">Disponibles: {{ product.stock }}</ion-badge> }
              </ion-label>
              <strong slot="end">{{ product.price | currency: 'MXN' : 'symbol-narrow' }}</strong>
            </ion-item>
          } @empty {
            <div class="state"><ion-icon name="cube-outline" />
              @if (vm.query()) { <h2>Sin coincidencias</h2><p>No hay productos con “{{ vm.query() }}”.</p> }
              @else { <h2>Sin productos</h2><p>Toca el botón + para agregar el primero.</p> }
            </div>
          }
        </ion-list>
      </app-load-state>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Nuevo producto" (click)="vm.create()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`,
  styles: `ion-badge { margin-right: 6px; }`
})
export class InventoryPage {
  readonly vm = inject(InventoryViewModel);

  constructor() { addIcons({ addOutline, cubeOutline, pricetagsOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
