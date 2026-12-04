import { Component, inject } from '@angular/core';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { PermissionsViewModel } from './permissions.view-model';

@Component({
  imports: [IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
  providers: [PermissionsViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Permisos</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <ion-list lines="full">
        <ion-item>
          <ion-label class="ion-text-wrap"><h2>Cámara</h2><p>Lee códigos de barras para encontrar productos. Es opcional: sin ella puedes escribir el código.</p></ion-label>
          <ion-badge slot="end" [color]="vm.granted() ? 'success' : 'medium'">{{ vm.label() }}</ion-badge>
        </ion-item>
        <ion-item>
          <ion-label class="ion-text-wrap"><h2>Internet</h2><p>Consulta y guarda tu cuenta, inventario, compras y ventas. Android lo concede al instalar.</p></ion-label>
        </ion-item>
      </ion-list>
      @if (vm.canRequest()) { <ion-button class="ion-margin" (click)="vm.request()">Permitir cámara</ion-button> }
      @if (vm.canChange()) { <ion-button class="ion-margin" fill="outline" (click)="vm.openSettings()">Cambiar en ajustes</ion-button> }
    </ion-content>`
})
export class PermissionsPage {
  readonly vm = inject(PermissionsViewModel);

  ionViewWillEnter(): void { this.vm.refresh(); }
}
