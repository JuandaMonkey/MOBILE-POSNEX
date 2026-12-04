import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonAccordion, IonAccordionGroup, IonBackButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, receiptOutline } from 'ionicons/icons';
import { LoadStateComponent } from '../shared/load-state.component';
import { SalesViewModel } from './sales.view-model';

@Component({
  imports: [CurrencyPipe, DatePipe, IonAccordion, IonAccordionGroup, IonBackButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonTitle, IonToolbar, LoadStateComponent],
  providers: [SalesViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Ventas</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <app-load-state [loading]="vm.loading()" [error]="vm.error()" (retry)="vm.load()">
        <ion-accordion-group>
          @for (sale of vm.sales(); track sale.id) {
            <ion-accordion [value]="sale.id">
              <ion-item slot="header" lines="full">
                <ion-label><h2>{{ sale.total | currency: 'MXN' : 'symbol-narrow' }}</h2><p>{{ sale.createdAt | date: 'dd/MM/yyyy HH:mm' }} · {{ vm.payment(sale) }}</p></ion-label>
              </ion-item>
              <div slot="content" class="detail">
                @for (item of sale.items; track item.productId) {
                  <p><span>{{ item.quantity }} × {{ item.productName }}</span><strong>{{ item.lineTotal | currency: 'MXN' : 'symbol-narrow' }}</strong></p>
                }
                <small class="muted">Folio {{ sale.folio }}</small>
              </div>
            </ion-accordion>
          } @empty { <div class="state"><ion-icon name="receipt-outline" /><h2>Sin ventas</h2><p>Toca el botón + para cobrar la primera.</p></div> }
        </ion-accordion-group>
      </app-load-state>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Nueva venta" (click)="vm.create()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`,
  styles: `
    ion-accordion-group { padding-bottom: 96px; }
    .detail { padding: 12px 16px; }
    .detail p { display: flex; justify-content: space-between; gap: 16px; margin: 0 0 8px; }
    small { overflow-wrap: anywhere; }`
})
export class SalesPage {
  readonly vm = inject(SalesViewModel);

  constructor() { addIcons({ addOutline, receiptOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
