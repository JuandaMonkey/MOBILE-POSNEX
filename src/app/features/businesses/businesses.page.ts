import { Component, inject } from '@angular/core';
import { IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, arrowForwardOutline, logOutOutline, restaurantOutline, shieldCheckmarkOutline, storefrontOutline } from 'ionicons/icons';
import { BusinessesViewModel } from './businesses.view-model';

@Component({
  imports: [IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonSpinner, IonTitle, IonToolbar],
  providers: [BusinessesViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-title><span class="logo">posnex</span></ion-title>
      <ion-buttons slot="end">
        <ion-button aria-label="Permisos" (click)="vm.showPermissions()"><ion-icon slot="icon-only" name="shield-checkmark-outline" /></ion-button>
        <ion-button aria-label="Cerrar sesión" (click)="vm.logout()"><ion-icon slot="icon-only" name="log-out-outline" /></ion-button>
      </ion-buttons>
    </ion-toolbar></ion-header>
    <ion-content>
      <header class="hello">
        <p class="eyebrow">{{ vm.greeting() }}</p>
        <h1>Elige tu <em>espacio.</em></h1>
        @if (!vm.loading() && !vm.error()) { <p class="muted">{{ vm.summary() }}</p> }
      </header>
      @if (vm.loading()) { <div class="state"><ion-spinner /></div> }
      @else if (vm.error()) { <div class="state"><p role="alert">{{ vm.error() }}</p><ion-button (click)="vm.load()">Reintentar</ion-button></div> }
      @else {
        <div class="grid">
          @for (business of vm.businesses(); track business.id) {
            <button class="biz" type="button" (click)="vm.open(business)">
              <span class="icon" [style.background]="business.primaryColor" [style.color]="business.secondaryColor"><ion-icon [name]="business.type === 'Restaurant' ? 'restaurant-outline' : 'storefront-outline'" /></span>
              <span class="kind">{{ business.type === 'Restaurant' ? 'Restaurante' : 'Comercio' }}</span>
              <strong>{{ business.name }}</strong>
              <span class="go">Abrir <ion-icon name="arrow-forward-outline" /></span>
            </button>
          } @empty { <div class="state"><ion-icon name="storefront-outline" /><h2>Sin negocios</h2><p>Toca el botón + para registrar el primero.</p></div> }
        </div>
      }
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Nuevo negocio" (click)="vm.create()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`,
  styles: `
    .logo { display: inline-flex; align-items: center; gap: 9px; font: 700 21px var(--posnex-display); letter-spacing: -0.6px; }
    .logo::before { content: 'P'; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: #181714; color: #d5bd8d; font-size: 19px; }
    .hello { padding: 24px 18px 6px; }
    .eyebrow { margin: 0; }
    h1 { font: 500 32px/1.1 var(--posnex-display); letter-spacing: -0.8px; margin: 8px 0 6px; }
    h1 em { color: var(--posnex-gold-deep); }
    .hello .muted { margin: 0; font-size: 14px; }
    .grid { display: grid; gap: 12px; padding: 14px 14px 120px; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
    .biz { all: unset; box-sizing: border-box; display: grid; gap: 6px; align-content: start; min-height: 164px; padding: 16px; border-radius: 12px;
      border: 1px solid var(--posnex-line); background: #fff; color: #25241f; cursor: pointer; }
    .biz:active { background: #faf9f6; }
    .icon { width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; background: #191815; color: #d5bd8d; font-size: 20px; margin-bottom: 8px; }
    .kind { font-size: 10px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase; color: #9c988f; }
    strong { font: 600 19px/1.15 var(--posnex-display); }
    .go { display: flex; align-items: center; gap: 4px; margin-top: auto; padding-top: 8px; font-size: 13px; font-weight: 600; color: #56534d; }
    .state { grid-column: 1 / -1; }
    ion-fab { margin-bottom: var(--ion-safe-area-bottom, 0); }`
})
export class BusinessesPage {
  readonly vm = inject(BusinessesViewModel);

  constructor() { addIcons({ addOutline, arrowForwardOutline, logOutOutline, restaurantOutline, shieldCheckmarkOutline, storefrontOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
