import { Component, inject } from '@angular/core';
import { IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, logOutOutline, restaurantOutline, shieldCheckmarkOutline, storefrontOutline } from 'ionicons/icons';
import { BusinessesViewModel } from './businesses.view-model';

@Component({
  imports: [IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar],
  providers: [BusinessesViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-title>Mis negocios</ion-title>
      <ion-buttons slot="end">
        <ion-button aria-label="Permisos" (click)="vm.showPermissions()"><ion-icon slot="icon-only" name="shield-checkmark-outline" /></ion-button>
        <ion-button aria-label="Cerrar sesión" (click)="vm.logout()"><ion-icon slot="icon-only" name="log-out-outline" /></ion-button>
      </ion-buttons>
    </ion-toolbar></ion-header>
    <ion-content>
      @if (vm.loading()) { <div class="state"><ion-spinner /></div> }
      @else if (vm.error()) { <div class="state"><p role="alert">{{ vm.error() }}</p><ion-button (click)="vm.load()">Reintentar</ion-button></div> }
      @else {
        <ion-list lines="full">
          @for (business of vm.businesses(); track business.id) {
            <ion-item button detail (click)="vm.open(business)">
              <ion-icon slot="start" [name]="business.type === 'Restaurant' ? 'restaurant-outline' : 'storefront-outline'" />
              <ion-label><h2>{{ business.name }}</h2><p>{{ business.type === 'Restaurant' ? 'Restaurante' : 'Comercio electrónico' }}</p></ion-label>
            </ion-item>
          } @empty { <div class="state"><h2>Sin negocios</h2><p>Toca el botón + para registrar el primero.</p></div> }
        </ion-list>
      }
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Nuevo negocio" (click)="vm.create()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`,
  styles: `ion-list { padding-bottom: 96px; } ion-fab { margin-bottom: var(--ion-safe-area-bottom, 0); }`
})
export class BusinessesPage {
  readonly vm = inject(BusinessesViewModel);

  constructor() { addIcons({ addOutline, logOutOutline, restaurantOutline, shieldCheckmarkOutline, storefrontOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }
}
