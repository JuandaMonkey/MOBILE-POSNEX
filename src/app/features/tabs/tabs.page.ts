import { Component, inject, viewChild } from '@angular/core';
import { IonBadge, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { bagHandleOutline, cartOutline, cubeOutline, receiptOutline } from 'ionicons/icons';
import { TabsViewModel } from './tabs.view-model';

@Component({
  imports: [IonBadge, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  providers: [TabsViewModel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="inventory" href="/business/inventory"><ion-icon name="cube-outline" /><ion-label>Inventario</ion-label></ion-tab-button>
        <ion-tab-button tab="purchases" href="/business/purchases"><ion-icon name="cart-outline" /><ion-label>Compras</ion-label></ion-tab-button>
        @if (vm.sells()) {
          <ion-tab-button tab="sales" href="/business/sales"><ion-icon name="receipt-outline" /><ion-label>Ventas</ion-label></ion-tab-button>
        }
        <ion-tab-button tab="orders" href="/business/orders">
          <ion-icon name="bag-handle-outline" /><ion-label>Pedidos</ion-label>
          @if (vm.pendingOrders()) { <ion-badge color="danger" [attr.aria-label]="vm.pendingOrders() + ' por aceptar'">{{ vm.pendingOrders() }}</ion-badge> }
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>`
})
export class TabsPage {
  readonly vm = inject(TabsViewModel);
  private readonly tabs = viewChild.required(IonTabs);
  private left = false;

  constructor() { addIcons({ bagHandleOutline, cartOutline, cubeOutline, receiptOutline }); }

  ionViewDidLeave(): void { this.left = true; }

  /** Ionic no avisa a la pestaña visible al volver de una pantalla externa (por ejemplo, Nueva compra). */
  ionViewWillEnter(): void {
    const outlet = this.tabs().outlet;
    if (this.left && outlet.isActivated) (outlet.component as { ionViewWillEnter?(): void }).ionViewWillEnter?.();
    this.left = false;
  }
}
